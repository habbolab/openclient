import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'code', 'openclient', 'frames.js'), 'utf8');

function page() {
  const frames = new Map();
  const timers = new Map();
  let next = 0;
  const listeners = [];
  const document = { visibilityState: 'visible', addEventListener: (type, f) => { assert.equal(type, 'visibilitychange'); listeners.push(f); } };
  const env = {
    document,
    requestAnimationFrame: (f) => { frames.set(++next, f); return next; },
    cancelAnimationFrame: (id) => frames.delete(id),
    setTimeout: (f) => { timers.set(++next, f); return next; },
    clearTimeout: (id) => timers.delete(id),
    performance: { now: () => 1234 },
  };
  const ocFrames = new Function(...Object.keys(env), `${source}\nreturn ocFrames;`)(...Object.values(env));
  const fire = (queue, time) => { const due = [...queue]; queue.clear(); for (const [, f] of due) f(time); };
  return {
    ocFrames, frames, timers,
    frame: (time) => fire(frames, time),
    timeout: () => fire(timers),
    show: (visible) => { document.visibilityState = visible ? 'visible' : 'hidden'; for (const f of listeners) f(); },
  };
}

test('a visible page runs the callback on the animation frame with its time', () => {
  const p = page();
  const calls = [];
  const id = p.ocFrames.request((time) => calls.push(time));
  assert.ok(id > 0);
  assert.equal(p.timers.size, 0);
  p.frame(42);
  assert.deepEqual(calls, [42]);
  p.frame(43);
  assert.deepEqual(calls, [42], 'once per request');
});

test('a hidden page runs the callback on a timer', () => {
  const p = page();
  p.show(false);
  const calls = [];
  p.ocFrames.request((time) => calls.push(time));
  assert.equal(p.frames.size, 0);
  p.timeout();
  assert.deepEqual(calls, [1234]);
});

test('hiding moves a waiting frame to a timer and showing moves it back, without a second run or a left handle', () => {
  const p = page();
  const calls = [];
  p.ocFrames.request(() => calls.push('a'));
  p.show(false);
  assert.equal(p.frames.size, 0, 'the frame request is cancelled');
  assert.equal(p.timers.size, 1);
  p.show(true);
  assert.equal(p.timers.size, 0, 'the timer is cleared');
  assert.equal(p.frames.size, 1);
  p.show(false);
  p.timeout();
  p.show(true);
  p.frame(1);
  assert.deepEqual(calls, ['a']);
  assert.equal(p.frames.size + p.timers.size, 0);
});

test('a cancelled request never runs, hidden or visible', () => {
  const p = page();
  const calls = [];
  const id = p.ocFrames.request(() => calls.push('a'));
  p.ocFrames.cancel(id);
  p.ocFrames.cancel(id);
  assert.equal(p.frames.size, 0);
  p.show(false);
  assert.equal(p.timers.size, 0);
  p.timeout();
  assert.deepEqual(calls, []);
});

test('a callback that asks for the next frame gets a new request', () => {
  const p = page();
  let runs = 0;
  const tick = () => { runs += 1; if (runs < 3) p.ocFrames.request(tick); };
  p.ocFrames.request(tick);
  p.frame(1);
  p.show(false);
  p.timeout();
  p.show(true);
  p.frame(2);
  assert.equal(runs, 3);
});

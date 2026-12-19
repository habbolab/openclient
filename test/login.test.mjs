import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'code', 'openclient', 'login.js'), 'utf8');

function client() {
  const loads = [];
  const renderer = { background: {}, canvas: { style: {} }, runners: { prerender: { add() {}, remove() {} } } };
  const env = {
    getApplicationRenderer: () => renderer,
    ocLoading: { say() {} },
    addEventListener() {},
    removeEventListener() {},
  };
  const ocLogin = new Function(...Object.keys(env), `${source}\nreturn ocLogin;`)(...Object.values(env));
  const localization = {
    getGameDataHashesUrl: () => 'https://gamedata/nl/gamedata/hashes2',
    getProperty: (key) => (key === 'environment.id' ? 'nl' : ''),
    loadLocalizationFromURL: (url, language) => loads.push([url, language]),
  };
  return { ocLogin, loads, localization };
}

test('the texts load while the game waits for a login, once, and only when asked for', () => {
  const asked = client();
  asked.ocLogin.texts();
  assert.deepEqual(asked.loads, []);
  asked.ocLogin.wait(() => {}, null, asked.localization);
  asked.ocLogin.texts();
  assert.deepEqual(asked.loads, [['https://gamedata/nl/gamedata/hashes2', 'nl']]);

  const late = client();
  late.ocLogin.wait(() => {}, null, late.localization);
  assert.deepEqual(late.loads, []);
  late.ocLogin.texts();
  assert.equal(late.loads.length, 1);

  const ticket = client();
  ticket.ocLogin.login('abc');
  ticket.ocLogin.texts();
  ticket.ocLogin.wait(() => {}, null, ticket.localization);
  assert.deepEqual(ticket.loads, []);
});

test('a window under the pointer is found on a canvas that is moved and scaled', () => {
  const handlers = {};
  const style = {};
  const renderer = {
    background: {},
    screen: { width: 400, height: 300 },
    canvas: { style, getBoundingClientRect: () => ({ left: 100, top: 50, width: 800, height: 600 }) },
    runners: { prerender: { add() {}, remove() {} } },
  };
  const env = {
    getApplicationRenderer: () => renderer,
    ocLoading: { say() {} },
    addEventListener: (type, run) => (handlers[type] = run),
    removeEventListener() {},
  };
  const ocLogin = new Function(...Object.keys(env), `${source}\nreturn ocLogin;`)(...Object.values(env));
  const box = { visible: true, x: 50, y: 50, width: 100, height: 100 };
  const windows = { getDesktop: () => ({ numChildren: 1, getChildAt: () => box }) };
  ocLogin.wait(() => {}, windows, null);
  handlers.pointermove({ type: 'pointermove', clientX: 120, clientY: 70 });
  assert.equal(style.pointerEvents, 'none');
  handlers.pointermove({ type: 'pointermove', clientX: 300, clientY: 250 });
  assert.equal(style.pointerEvents, '');
  handlers.pointermove({ type: 'pointermove', clientX: 450, clientY: 250 });
  assert.equal(style.pointerEvents, 'none');
});

test('the pointer still works when the renderer is gone at login', () => {
  const handlers = {};
  const layers = [];
  const style = {};
  let renderer = {
    background: {},
    canvas: { style, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) },
    runners: { prerender: { add: (layer) => layers.push(layer), remove() {} } },
  };
  const env = {
    getApplicationRenderer: () => renderer,
    ocLoading: { say() {} },
    addEventListener: (type, run) => (handlers[type] = run),
    removeEventListener() {},
  };
  const ocLogin = new Function(...Object.keys(env), `${source}\nreturn ocLogin;`)(...Object.values(env));
  ocLogin.wait(() => {}, { getDesktop: () => null }, null);
  renderer = null;
  assert.equal(ocLogin.login('abc'), true);
  handlers.pointermove({ type: 'pointermove', clientX: 1, clientY: 1 });
  layers[0].prerender();
  assert.equal(style.pointerEvents, 'none');
});

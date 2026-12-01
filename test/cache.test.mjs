import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const ASSET = 'https://images.habbo.com/dcr/hof_furni/12345/chair.nitro';

const load = () => {
  const calls = [];
  let release;
  const gate = new Promise((done) => (release = done));
  const context = {
    URL,
    Response,
    location: { href: 'https://habbolab.github.io/openclient/' },
    fetch: async (input, init) => {
      calls.push({ input, init });
      await gate;
      return new Response('asset', { headers: { 'content-type': 'application/octet-stream' } });
    },
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(readFileSync(new URL('../src/code/openclient/cache.js', import.meta.url), 'utf8'), context);
  return { context, calls, release };
};

test('one caller giving up does not cancel the shared download for the others', async () => {
  const { context, calls, release } = load();
  const first = new AbortController();
  const a = context.fetch(ASSET, { signal: first.signal });
  const b = context.fetch(ASSET);
  first.abort();
  await assert.rejects(a);
  release();
  assert.equal(await (await b).text(), 'asset');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.signal, undefined);
});

test('aborting after the download finished leaves nothing unhandled', async () => {
  const { context, release } = load();
  const controller = new AbortController();
  release();
  const response = await context.fetch(ASSET, { signal: controller.signal });
  let unhandled = 0;
  const count = () => unhandled++;
  process.on('unhandledRejection', count);
  controller.abort();
  await new Promise((done) => setTimeout(done, 20));
  process.off('unhandledRejection', count);
  assert.equal(await response.text(), 'asset');
  assert.equal(unhandled, 0);
});

test('a Request goes to the network untouched', async () => {
  const { context, calls, release } = load();
  release();
  const request = new Request(ASSET, { method: 'POST', body: 'x' });
  await context.fetch(request);
  assert.equal(calls[0].input, request);
});

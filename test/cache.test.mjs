import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const ASSET = 'https://images.habbo.com/dcr/hof_furni/12345/chair.nitro';
const BASE = 'https://habbolab.github.io/openclient/';
const BUNDLE = `${BASE}bundles/room-content.hab`;
const tick = () => new Promise((done) => setTimeout(done, 20));

const fakeIndexedDB = () => {
  const stores = new Map();
  const request = (run) => {
    const pending = {};
    queueMicrotask(() => {
      pending.result = run();
      pending.onsuccess?.();
    });
    return pending;
  };
  const store = (name) => {
    const map = stores.get(name);
    return {
      get: (key) => request(() => map.get(key)),
      put: (value, key) => request(() => void map.set(key, structuredClone(value))),
      delete: (key) => request(() => void map.delete(key)),
      getAll: () => request(() => [...map.values()]),
      getAllKeys: () => request(() => [...map.keys()]),
      clear: () => request(() => map.clear()),
    };
  };
  const db = {
    createObjectStore: (name) => stores.set(name, new Map()),
    transaction: () => {
      const change = { objectStore: store };
      setTimeout(() => change.oncomplete?.());
      return change;
    },
  };
  return {
    stores,
    open: () => {
      const opening = {};
      setTimeout(() => {
        opening.result = db;
        if (!stores.size) {
          opening.transaction = { objectStore: store };
          opening.onupgradeneeded({ oldVersion: 0 });
        }
        opening.onsuccess();
      });
      return opening;
    },
  };
};

const STAMP = '2026-12-19T10:00:00.000Z';
const load = ({ release = 'openclient.2026.12.19.1', builtAt = STAMP, base = BASE, indexedDB, open = false } = {}) => {
  const calls = [];
  let opened;
  const gate = open ? Promise.resolve() : new Promise((done) => (opened = done));
  const context = {
    URL,
    Response,
    indexedDB,
    structuredClone,
    queueMicrotask,
    setTimeout: (run, ms) => setTimeout(run, ms).unref(),
    console: { warn() {} },
    __OC_PACKED__: false,
    __OC_RELEASE__: release,
    __OC_BUILT_AT__: builtAt,
    __ocScriptUrl: `${base}launcher.js`,
    location: { href: base },
    fetch: async (input, init) => {
      calls.push({ input, init });
      await gate;
      return new Response(`asset ${release}`, { headers: { 'content-type': 'application/octet-stream' } });
    },
  };
  context.globalThis = context;
  vm.createContext(context);
  for (const file of ['packed.js', 'cache.js']) vm.runInContext(readFileSync(new URL(`../src/code/openclient/${file}`, import.meta.url), 'utf8'), context);
  return { context, calls, release: opened };
};

test('one caller giving up does not cancel the shared download for the others', async () => {
  const { context, calls, release } = load();
  const first = new AbortController();
  const a = context.fetch(ASSET, { signal: first.signal });
  const b = context.fetch(ASSET);
  first.abort();
  await assert.rejects(a);
  release();
  assert.match(await (await b).text(), /^asset/);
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
  assert.match(await response.text(), /^asset/);
  assert.equal(unhandled, 0);
});

test('a Request goes to the network untouched', async () => {
  const { context, calls, release } = load();
  release();
  const request = new Request(ASSET, { method: 'POST', body: 'x' });
  await context.fetch(request);
  assert.equal(calls[0].input, request);
});

test('a bundle is served from the cache for the same release', async () => {
  const indexedDB = fakeIndexedDB();
  const first = load({ indexedDB, open: true });
  assert.equal(await (await first.context.fetch(BUNDLE)).text(), 'asset openclient.2026.12.19.1');
  await tick();
  const second = load({ indexedDB, open: true });
  const response = await second.context.fetch(BUNDLE);
  assert.equal(await response.text(), 'asset openclient.2026.12.19.1');
  assert.equal(response.headers.get('content-type'), 'application/octet-stream');
  assert.equal(second.calls.length, 0);
  assert.deepEqual([...indexedDB.stores.get('index').keys()], [`${BUNDLE}#openclient.2026.12.19.1.${STAMP}`]);
});

test('a new release fetches its bundles again and evicts the old ones', async () => {
  const indexedDB = fakeIndexedDB();
  const old = load({ indexedDB, open: true });
  await old.context.fetch(BUNDLE);
  await tick();
  const next = load({ release: 'openclient.2026.12.19.2', indexedDB, open: true });
  assert.equal(await (await next.context.fetch(BUNDLE)).text(), 'asset openclient.2026.12.19.2');
  assert.equal(next.calls.length, 1);
  assert.equal(next.calls[0].input, BUNDLE);
  await tick();
  await next.context.ocAssetCache.prune();
  for (const store of ['assets', 'index']) assert.deepEqual([...indexedDB.stores.get(store).keys()], [`${BUNDLE}#openclient.2026.12.19.2.${STAMP}`]);
});

test('bundles elsewhere or with a query are not cached', async () => {
  const indexedDB = fakeIndexedDB();
  const { context, calls } = load({ indexedDB, open: true });
  for (let round = 0; round < 2; round++) {
    for (const address of [ASSET, `${BUNDLE}?v=1`, 'https://example.com/bundles/room-content.hab', `${BASE}client.json`]) await context.fetch(address);
    await tick();
  }
  assert.equal(calls.length, 7);
  assert.deepEqual([...indexedDB.stores.get('index').keys()], [ASSET]);
});

test('the budget still evicts the least recently used entries', async () => {
  const indexedDB = fakeIndexedDB();
  const { context } = load({ indexedDB, open: true });
  await context.fetch(ASSET);
  await tick();
  await context.fetch(BUNDLE);
  await tick();
  const index = indexedDB.stores.get('index');
  index.set(ASSET, { ...index.get(ASSET), used: 1 });
  await context.ocAssetCache.prune(index.get(`${BUNDLE}#openclient.2026.12.19.1.${STAMP}`).size);
  assert.deepEqual([...index.keys()], [`${BUNDLE}#openclient.2026.12.19.1.${STAMP}`]);
  assert.deepEqual([...indexedDB.stores.get('assets').keys()], [`${BUNDLE}#openclient.2026.12.19.1.${STAMP}`]);
});

test('a rebuild under the same release name fetches its bundles again', async () => {
  const indexedDB = fakeIndexedDB();
  const old = load({ release: 'openclient.2026.12.19.dev', indexedDB, open: true });
  await old.context.fetch(BUNDLE);
  await tick();
  const next = load({ release: 'openclient.2026.12.19.dev', builtAt: '2026-12-19T11:00:00.000Z', indexedDB, open: true });
  await next.context.fetch(BUNDLE);
  assert.equal(next.calls.length, 1);
  await tick();
  await next.context.ocAssetCache.prune();
  assert.deepEqual([...indexedDB.stores.get('index').keys()], [`${BUNDLE}#openclient.2026.12.19.dev.2026-12-19T11:00:00.000Z`]);
});

test('two installs on one origin keep each other\'s bundles', async () => {
  const indexedDB = fakeIndexedDB();
  const other = 'https://habbolab.github.io/openglaze/client/';
  const a = load({ indexedDB, open: true });
  await a.context.fetch(BUNDLE);
  await tick();
  const b = load({ release: 'openclient.2026.12.19.dev', base: other, indexedDB, open: true });
  await b.context.fetch(`${other}bundles/room-content.hab`);
  await tick();
  await b.context.ocAssetCache.prune();
  const again = load({ indexedDB, open: true });
  await again.context.fetch(BUNDLE);
  await again.context.ocAssetCache.prune();
  const back = load({ release: 'openclient.2026.12.19.dev', base: other, indexedDB, open: true });
  await back.context.fetch(`${other}bundles/room-content.hab`);
  assert.equal(again.calls.length + back.calls.length, 0);
  assert.equal(indexedDB.stores.get('index').size, 2);
});

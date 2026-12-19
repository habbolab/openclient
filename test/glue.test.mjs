import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const BASE = 'https://habbolab.github.io/openclient/';
const source = (file) => readFileSync(new URL(`../src/code/openclient/${file}`, import.meta.url), 'utf8');

const page = (globals = {}, files = []) => {
  const calls = [];
  const context = {
    URL,
    Response,
    TextEncoder,
    Uint8Array,
    atob,
    structuredClone,
    queueMicrotask,
    setTimeout: (run, ms) => setTimeout(run, ms).unref(),
    clearTimeout,
    console: { warn() {}, error() {} },
    WebSocket: class {},
    location: { href: BASE, protocol: 'https:' },
    __OC_PACKED__: false,
    __OC_RELEASE__: 'openclient.test',
    __OC_BUILT_AT__: '',
    __ocScriptUrl: `${BASE}launcher.js`,
    fetch: async (input, init) => {
      calls.push(String(input instanceof Request ? input.url : input));
      return new Response(`network ${input}`);
    },
    ...globals,
  };
  context.globalThis = context;
  vm.createContext(context);
  for (const file of ['packed.js', ...files]) vm.runInContext(source(file), context);
  return { context, calls };
};

test('fetch stages run in their defined order whatever order they were added in', async () => {
  const { context, calls } = page();
  const seen = [];
  const stage = (name) => (input, init, next) => (seen.push(name), next(`${input}>${name}`, init));
  context.ocFetch.add('packed', stage('packed'));
  const stop = context.ocFetch.add('assets', stage('assets'));
  context.ocFetch.add('cache', stage('cache'));
  context.ocFetch.add('pages', stage('pages'));
  context.ocFetch.add('cache', stage('cache 2'));
  await context.fetch('a');
  assert.deepEqual(seen, ['assets', 'pages', 'cache', 'cache 2', 'packed']);
  assert.deepEqual(calls, ['a>assets>pages>cache>cache 2>packed']);
  stop();
  seen.length = 0;
  await context.fetch('b');
  assert.deepEqual(seen, ['pages', 'cache', 'cache 2', 'packed']);
  assert.throws(() => context.ocFetch.add('later', stage('later')), /no fetch stage later/);
  assert.throws(() => context.ocFetch.stages.push('later'), /not extensible/);
});

test('a stage that throws rejects the fetch instead of throwing', async () => {
  const { context } = page();
  context.ocFetch.add('pages', () => {
    throw new Error('broken');
  });
  const pending = context.fetch('a');
  assert.equal(typeof pending.then, 'function');
  await assert.rejects(pending, /broken/);
});

test('help pages are moved to the copy before the cache sees the address', async () => {
  const { context, calls } = page({ __GAME_SESSION__: { gamedataUrl: 'https://copy.example/data/' } }, ['loading.js', 'cache.js', 'gamedata.js']);
  await context.fetch('https://www.habbo.com/gamedata/habbopages/help.txt');
  assert.deepEqual(calls, ['https://copy.example/data/gamedata/habbopages/help.txt']);
  assert.equal(context.ocLoading.text, 'Downloading habbopages');
});

const packedPage = (scripts) => {
  const tags = [];
  const document = {
    head: {
      append(tag) {
        tags.push(tag);
        setTimeout(() => {
          const run = scripts[tag.src.slice(BASE.length)];
          if (run === undefined) return tag.onerror();
          run(context);
          tag.onload();
        });
      },
    },
    createElement: () => ({ remove() {} }),
  };
  const { context, calls } = page({ __OC_PACKED__: true, document, location: { href: `file:///x/index.html`, protocol: 'file:' }, __ocScriptUrl: `${BASE}launcher.js` });
  return { context, calls, tags };
};

test('a packed file is served from its script and fetched again only by loading the script again', async () => {
  const bytes = Uint8Array.from({ length: 300 }, (_, at) => at % 256);
  const { context, tags } = packedPage({
    'bundles/a.hab.js': (context) => context.__ocFile('bundles/a.hab', Buffer.from(bytes).toString('base64')),
    'client.json.js': (context) => context.__ocFile('client.json', { a: 1 }),
  });
  const [one, two] = await Promise.all([context.fetch(`${BASE}bundles/a.hab`), context.fetch('bundles/a.hab?v=1')]);
  assert.deepEqual(new Uint8Array(await one.arrayBuffer()), bytes);
  assert.deepEqual(new Uint8Array(await two.arrayBuffer()), bytes);
  assert.equal(tags.length, 1);
  await context.fetch(`${BASE}bundles/a.hab`);
  assert.equal(tags.length, 2);
  const json = await context.fetch(`${BASE}client.json`);
  assert.equal(json.headers.get('content-type'), 'application/json');
  assert.deepEqual(await json.json(), { a: 1 });
});

test('a packed file that loads without registering, or does not load, is a 404 instead of a hang', async () => {
  const { context, calls } = packedPage({
    'wrong.json.js': (context) => context.__ocFile('other.json', {}),
  });
  assert.equal((await context.fetch(`${BASE}wrong.json`)).status, 404);
  assert.equal((await context.fetch(`${BASE}missing.json`)).status, 404);
  assert.equal(await (await context.fetch('https://example.com/x')).text(), 'network https://example.com/x');
  assert.deepEqual(calls, ['https://example.com/x']);
});

test('the loading screen names a socket host and survives a relative socket address', () => {
  const opened = [];
  class WebSocket {
    constructor(address) {
      opened.push(address);
    }
    addEventListener() {}
  }
  const { context } = page({ WebSocket }, ['loading.js']);
  const seen = [];
  const stop = context.ocLoading.watch((text) => seen.push(text));
  new context.WebSocket('wss://game.example:30001/websocket');
  new context.WebSocket('/websocket');
  stop();
  assert.deepEqual(opened, ['wss://game.example:30001/websocket', '/websocket']);
  assert.deepEqual(seen, ['Connecting to game.example:30001', 'Connecting to habbolab.github.io']);
});

test('a cached image link is let go once the image has loaded', async () => {
  const revoked = [];
  const url = Object.assign(class extends URL {}, { createObjectURL: () => 'blob:1', revokeObjectURL: (link) => revoked.push(link) });
  const { context } = page({ URL: url }, ['cache.js']);
  const listeners = {};
  const image = { addEventListener: (type, run) => (listeners[type] = run) };
  const link = await context.ocAssetCache.url('https://images.habbo.com/c_images/album/a.png', image);
  assert.equal(link, 'blob:1');
  assert.deepEqual(revoked, []);
  listeners.load();
  assert.deepEqual(revoked, ['blob:1']);
});

test('the cache goes to the network when the database is blocked, says so once, and tries again later', async () => {
  const RETRY_OPEN_MS = 60000;
  const warnings = [];
  let now = 1000;
  let opens = 0;
  const Clock = class extends Date {
    static now = () => now;
  };
  const indexedDB = {
    open: () => {
      opens++;
      const request = {};
      setTimeout(() => request.onblocked());
      return request;
    },
  };
  const { context, calls } = page({ indexedDB, Date: Clock, console: { warn: (...args) => warnings.push(args) } }, ['cache.js']);
  const asset = 'https://images.habbo.com/dcr/hof_furni/1/a.nitro';
  assert.equal(await (await context.fetch(asset)).text(), `network ${asset}`);
  assert.equal(await (await context.fetch(asset)).text(), `network ${asset}`);
  assert.equal(calls.length, 2);
  assert.equal(warnings.length, 1);
  assert.equal(opens, 1);
  now += RETRY_OPEN_MS + 1;
  assert.equal(await (await context.fetch(asset)).text(), `network ${asset}`);
  assert.equal(opens, 2);
  assert.equal(warnings.length, 1);
});

const badges = (oc) => {
  const document = { createElement: () => ({ getContext: () => ({ drawImage() {} }), toDataURL: () => 'data:badge' }) };
  const context = { oc, document, URL, location: { href: BASE, origin: 'https://habbolab.github.io' }, setTimeout, clearTimeout, console: { warn() {} } };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(source('badges.js'), context);
  return context.ocBadges;
};

test('badge symbol codes map to the hotel part ids', () => {
  const { symbolId } = badges();
  assert.deepEqual([1, 44, 45, 67, 68, 103, 104, 113, 114, 115, 141, 158].map(symbolId), [21, 64, 69, 91, 173, 208, 122, 131, 210, 132, 209, 211]);
});

test('badge parts are asked for again after the game was not ready', async () => {
  const sent = [];
  const oc = {};
  const ocBadges = badges(oc);
  const address = 'https://www.habbo.com/habbo-imaging/badge/b01010.png';
  assert.equal(await ocBadges.source(address), address);
  const taps = { in: [], out: [] };
  Object.assign(oc, {
    tap: {
      incoming: (run) => (taps.in.push(run), () => taps.in.splice(taps.in.indexOf(run), 1)),
      outgoing: (run) => (taps.out.push(run), () => taps.out.splice(taps.out.indexOf(run), 1)),
    },
    send: (name) => sent.push(name),
  });
  const pending = ocBadges.source(address);
  assert.deepEqual(sent, ['GetGuildEditorData']);
  let blocked = false;
  const message = { name: 'GuildEditorDataMessageEvent', values: { data: { baseParts: [], layerParts: [], badgeColors: [] } }, block: () => (blocked = true) };
  for (const run of taps.in.slice()) run(message);
  assert.equal(blocked, true);
  assert.deepEqual(taps, { in: [], out: [] });
  assert.equal(await pending, 'data:badge');
});

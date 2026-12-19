import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { deflateRawSync } from 'node:zlib';

const load = (...files) => {
  const wrapped = [];
  const context = {
    console,
    queueMicrotask,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    TextEncoder,
    TextDecoder,
    Blob,
    File,
    Response,
    TransformStream,
    DecompressionStream,
    URL,
    URLSearchParams,
    WebSocket: class {},
    localStorage: new Map(Object.entries({})),
    oc: {
      class: (name) => (name === 'Counter' ? Counter : null),
      wrap: (type, method, replacement) => {
        const original = type.prototype[method];
        wrapped.push(method);
        type.prototype[method] = function (...args) {
          return replacement.call(this, (...a) => original.apply(this, a), ...args);
        };
      },
    },
  };
  context.localStorage.getItem = (key) => context.localStorage.get(key) ?? null;
  context.localStorage.setItem = (key, value) => context.localStorage.set(key, String(value));
  context.localStorage.removeItem = (key) => context.localStorage.delete(key);
  context.globalThis = context;
  class Counter {
    tally(n) {
      return n + 1;
    }
  }
  vm.createContext(context);
  for (const file of files) if (typeof file == 'object') Object.assign(context.oc, file); else vm.runInContext(readFileSync(new URL(`../src/sdk/${file}`, import.meta.url), 'utf8'), context);
  return { oc: context.oc, Counter, wrapped, context };
};

const memoryDatabase = () => {
  const rows = new Map();
  const store = {
    getAll: () => ({ result: [...rows.values()].map((row) => structuredClone(row)) }),
    put: (row) => (rows.set(row.id, structuredClone(row)), { result: row.id }),
    delete: (id) => (rows.delete(id), {}),
  };
  const db = {
    transaction: () => {
      const transaction = { objectStore: () => store };
      setTimeout(() => transaction.oncomplete());
      return transaction;
    },
    close() {},
  };
  return {
    rows,
    open: () => {
      const request = { result: db };
      setTimeout(() => request.onsuccess());
      return request;
    },
  };
};

test('a packet reads, writes and replaces the wire types, and keeps its place', () => {
  const { oc } = load('packet.js');
  const packet = oc.Packet.of('out', 'Test', 5, 'hé', true);
  assert.equal(packet.hex(), '00 00 00 05 00 03 68 c3 a9 01');
  assert.deepEqual([...packet.read('isb')], [5, 'hé', true]);
  packet.reset().skip(4).replaceString('a longer text');
  assert.equal(packet.readBool(), true);
  assert.deepEqual([...packet.reset().read('is')], [5, 'a longer text']);
  assert.equal(packet.changed, true);
  packet.reset().replaceInt(-2);
  assert.equal(packet.reset().readInt(), -2);
  assert.throws(() => packet.reset(packet.length).readInt(), /the packet ends/);
});

test('an expression parses to bytes and a packet writes it back the same', () => {
  const { oc } = load('packet.js');
  const packet = oc.Packet.parse('{out:Chat}{s:"hi {x}"}{i:0}{i:-1}{u:7}{l:12345678901}{x:00ff}');
  assert.equal(packet.direction, 'out');
  assert.equal(packet.name, 'Chat');
  assert.deepEqual([...packet.read('siiul')], ['hi {x}', 0, -1, 7, 12345678901]);
  assert.deepEqual([...packet.readBytes()], [0, 255]);
  assert.equal(oc.Packet.parse(packet.toExpression(packet.parts)).hex(), packet.hex());
  assert.throws(() => oc.Packet.parse('{i:1}'), /first part/);
});

test('state tells its watchers, and a ref reads and writes one key', () => {
  const { oc } = load('core.js');
  const ext = oc.extension('one');
  const state = ext.state({ on: false, name: 'a' });
  const seen = [];
  state.watch((key, value) => seen.push([key, value]));
  const on = state.ref('on');
  on.set(true);
  state.name = 'b';
  state.name = 'b';
  assert.deepEqual(seen, [['on', true], ['name', 'b']]);
  assert.equal(on.get(), true);
});

test('an extension keeps its own storage and persisted state', () => {
  const { oc } = load('core.js');
  const ext = oc.extension('two');
  ext.storage.set('count', 3);
  assert.equal(ext.storage.get('count'), 3);
  assert.equal(oc.extension('other').storage.get('count', 0), 0);
  ext.state({ level: 1 }, { persist: true }).level = 4;
  assert.equal(oc.extension('two').state({ level: 1 }, { persist: true }).level, 4);
});

test('a failing callback is recorded on its extension and does not throw', () => {
  const { oc } = load('core.js');
  const ext = oc.extension('three');
  const run = ext.guard(() => {
    throw new Error('broken');
  }, 'a test');
  const quiet = console.error;
  console.error = () => {};
  try {
    assert.equal(run(), undefined);
  } finally {
    console.error = quiet;
  }
  assert.equal(ext.errors.length, 1);
  assert.equal(ext.errors[0].message, 'broken');
});

test('wraps chain in order, and disposing an extension takes back everything it added', () => {
  const { oc, Counter } = load('core.js');
  const first = oc.extension('first');
  const second = oc.extension('second');
  first.wrap('Counter', 'tally', (next, n) => next(n) * 10);
  second.wrap('Counter', 'tally', (next, n) => next(n) + 100);
  let events = 0;
  first.on('ping', () => events++);
  const counter = new Counter();
  assert.equal(counter.tally(1), 120);
  oc.sdk.emit('ping');
  first.dispose();
  oc.sdk.emit('ping');
  assert.equal(counter.tally(1), 102);
  assert.equal(events, 1);
  assert.equal(first.active, false);
  second.dispose();
  assert.equal(counter.tally(1), 2);
});

test('a wrap that throws falls back to the method itself', () => {
  const { oc, Counter } = load('core.js');
  const ext = oc.extension('faulty');
  ext.wrap('Counter', 'tally', () => {
    throw new Error('oops');
  });
  const quiet = console.error;
  console.error = () => {};
  try {
    assert.equal(new Counter().tally(4), 5);
  } finally {
    console.error = quiet;
  }
  assert.equal(ext.errors.length, 1);
});

test('message ids resolve with the built-in protocol', () => {
  const ids = { events: { ChatMessageEvent: 10 }, composers: { ChatMessageComposer: 20 } };
  const tap = { incoming: () => () => {}, outgoing: () => () => {} };
  const { oc } = load('core.js', 'packet.js', { messages: () => ids, tap, onMessage: () => () => {} }, 'packets.js');
  const { packets } = oc.extension('ids');
  assert.equal(packets.id('Chat', 'out'), 20);
  assert.equal(packets.name(10, 'in'), 'Chat');
});

test('an extension that has stopped takes back what it registers late', () => {
  const { oc, Counter } = load('core.js');
  const ext = oc.extension('late');
  ext.dispose();
  let undone = 0;
  ext.own(() => undone++);
  assert.equal(undone, 1);
  ext.wrap('Counter', 'tally', (next, n) => next(n) * 10);
  assert.equal(new Counter().tally(1), 2);
});

const packetSdk = (extra = {}) => {
  const taps = {};
  const tap = { incoming: (fn) => (taps.in = fn), outgoing: (fn) => (taps.out = fn) };
  const ids = { events: { TestMessageEvent: 10 }, composers: { ChatMessageComposer: 20 } };
  const { oc } = load('core.js', 'packet.js', { messages: () => ids, tap, onMessage: () => () => {}, ...extra }, 'packets.js');
  return { oc, taps };
};

test('a request that can not be sent leaves nothing waiting', async () => {
  const { oc } = packetSdk({ send: () => { throw new Error('no connection'); } });
  const unhandled = [];
  const record = (error) => unhandled.push(error);
  process.on('unhandledRejection', record);
  await assert.rejects(oc.extension('request').packets.request('Chat', undefined, 'Test', { timeout: 20 }), /no connection/);
  await new Promise((done) => setTimeout(done, 60));
  process.off('unhandledRejection', record);
  assert.deepEqual(unhandled, []);
});

test('an incoming message has values even when the client has no listener for it', () => {
  class Parser {
    flush() {}
    parse(data) {
      this._count = data.bytes[0];
    }
    get count() {
      return this._count;
    }
  }
  const classes = {
    TestMessageEvent: class { get parserClass() { return Parser; } },
    EvaMessageDataWrapper: class { constructor(id, bytes) { this.bytes = bytes.data; } },
    ByteArray: class { constructor(data) { this.data = data; } },
  };
  const { oc, taps } = packetSdk({ class: (name) => classes[name] ?? null });
  let seen = null;
  oc.extension('values').packets.intercept('in', 'Test', (message) => (seen = message.values?.count));
  taps.in({ id: 10, name: 'TestMessageEvent', values: null, bytes: Uint8Array.of(7) });
  assert.equal(seen, 7);
});

test('an extension from a file installs with any script or extension name', async () => {
  const { oc } = load('core.js', { release: { config: {}, script: 'file:///openclient/launcher.js' } }, 'extensions.js');
  const script = await oc.extensions.resolveFiles([new File(['oc.extension();'], 'my script (1).js')]);
  assert.equal(script.id, 'my-script-1');
  assert.deepEqual([...script.order], ['my-script-1-.js']);
  const named = await oc.extensions.resolveFiles([new File([JSON.stringify({ name: 'Über tool', files: ['a.js'] })], 'extension.json'), new File([''], 'a.js')]);
  assert.equal(named.id, 'ber-tool');
  const manifest = (name) => [new File([JSON.stringify({ name, files: ['a.js'] })], 'extension.json'), new File([''], 'a.js')];
  assert.equal((await oc.extensions.resolveFiles(manifest('_private tool'))).id, 'private-tool');
  assert.equal((await oc.extensions.resolveFiles(manifest('x'.repeat(80)))).id.length, 64);
});

test('an extension that needs a newer client is not installed', async () => {
  const { oc } = load('core.js', { release: { name: 'openclient.2026.12.19.dev', config: {}, script: 'file:///openclient/launcher.js' } }, 'extensions.js');
  const files = (client) => [new File([JSON.stringify({ name: 'new', client, files: ['a.js'] })], 'extension.json'), new File([''], 'a.js')];
  await assert.rejects(oc.extensions.install(files('>=2026.12.20')), /needs openclient 2026\.12\.20 or newer/);
  assert.equal((await oc.extensions.resolveFiles(files('>=2026.12.19'))).client, '>=2026.12.19');
});

test('a temporary extension runs only in embed mode, and a normal start removes it', async () => {
  const indexedDB = memoryDatabase();
  const client = (search) => {
    const ran = [];
    const { oc, context } = load('core.js', { release: { config: {}, script: 'file:///openclient/launcher.js' }, script: async (address, data) => ran.push(data.ocId) }, 'extensions.js');
    Object.assign(context, { indexedDB, location: { search } });
    return { oc, ran };
  };
  const files = (name) => [new File([JSON.stringify({ name, files: ['a.js'] })], 'extension.json'), new File([''], 'a.js')];
  const first = client('');
  await first.oc.extensions.install(files('kept'));
  await first.oc.extensions.install(files('trial'), { temporary: true });
  assert.equal(indexedDB.rows.get('trial').temporary, true);
  assert.equal(indexedDB.rows.get('kept').temporary, undefined);
  const embedded = client('?embed&hotel=nl');
  await embedded.oc.sdk.start();
  assert.deepEqual(embedded.ran, ['trial']);
  assert.deepEqual([...indexedDB.rows.keys()].sort(), ['kept', 'trial']);
  const normal = client('');
  await normal.oc.sdk.start();
  assert.deepEqual(normal.ran, ['kept']);
  assert.deepEqual([...indexedDB.rows.keys()], ['kept']);
});

test('a zip that unpacks bigger than it says is refused', async () => {
  const { oc } = load('core.js', { release: { config: {}, script: 'file:///openclient/launcher.js' } }, 'extensions.js');
  const name = Buffer.from('a.js');
  const data = deflateRawSync(Buffer.alloc(17 * 1024 * 1024));
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(10, 22);
  local.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(10, 24);
  central.writeUInt16LE(name.length, 28);
  const centralAt = local.length + name.length + data.length;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + name.length, 12);
  end.writeUInt32LE(centralAt, 16);
  const zip = new File([local, name, data, central, name, end], 'bomb.zip');
  await assert.rejects(oc.extensions.resolveFiles([zip]), /unpacks too big/);
});

test('a whisper names the recipient and the text apart, as the client does', () => {
  class RoomEngine {
    initComponent() {}
  }
  const sent = [];
  const tap = { incoming: () => () => {}, outgoing: () => () => {} };
  const { oc } = load('core.js', 'packet.js', { messages: () => ({ events: {}, composers: {} }), tap, onMessage: () => () => {}, class: (name) => (name === 'RoomEngine' ? RoomEngine : null) }, 'packets.js', 'game.js');
  const engine = new RoomEngine();
  engine.activeRoomId = 1;
  engine.roomSessionManager = { getSession: () => ({ sendWhisperMessage: (...args) => sent.push(args) }) };
  RoomEngine.prototype.initComponent.call(engine);
  oc.extension('whisper').game.whisper({ name: 'Bubbles' }, 'hi there');
  assert.deepEqual(sent, [['Bubbles', 'hi there', 0]]);
});

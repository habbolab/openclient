import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/code/openclient/extensions.js', import.meta.url), 'utf8').replaceAll('import.meta.url', '"https://habbolab.github.io/openclient/launcher.js"');

const client = () => {
  const parsed = [];
  const handled = [];
  const written = [];
  class ByteArray {
    constructor(bytes = new Uint8Array()) {
      this.bytes = [...bytes];
      this.position = 0;
    }
    get length() {
      return this.bytes.length;
    }
    toUint8Array() {
      return Uint8Array.from(this.bytes);
    }
    writeInt(value) {
      this.bytes.push(value >>> 24, (value >>> 16) & 255, (value >>> 8) & 255, value & 255);
    }
    writeShort(value) {
      this.bytes.push((value >>> 8) & 255, value & 255);
    }
    writeBytes(other) {
      this.bytes.push(...other.bytes);
    }
  }
  class EvaMessageDataWrapper {
    constructor(id, data) {
      this.$id = id;
      this.$data = data;
    }
    getID() {
      return this.$id;
    }
  }
  class PingEvent {}
  class SocketConnection {
    $parseReceivedMessage(data) {
      parsed.push(data.getID());
      return [data.getID() === 5 ? new PingEvent() : Object.create(null)];
    }
    $handleReceivedMessage(id) {
      handled.push(id);
    }
    send() {
      return !this.refuse;
    }
    sendUnencrypted() {
      return true;
    }
  }
  const context = {
    console: { error() {}, warn() {} },
    URL,
    Uint8Array,
    WeakSet,
    ByteArray,
    EvaMessageDataWrapper,
    SocketConnection,
    HabboCommunicationManager: class {},
    EvaWireFormat: class {
      encode() {
        return new ByteArray();
      }
    },
    HabboMessages: class {
      events = { 5: PingEvent };
      composers = {};
    },
    Core: { crash() {} },
    __ocNamed: new Map([['PingEvent', PingEvent]]),
    __OC_RELEASE__: 'test',
    __OC_BUILD_DATE__: '',
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(source, context);
  const link = new SocketConnection();
  link.$socket = { connected: true, writeBytes: (packet) => written.push(packet.toUint8Array()), flush() {} };
  link.$clientToServerEncryption = null;
  link.$messageClassManager = { getMessageEventsForID: () => [{ parser: { flush() {} } }] };
  return { context, link, parsed, handled, written, wire: (id) => link.$parseReceivedMessage(new EvaMessageDataWrapper(id, new ByteArray())) };
};

test('injected messages keep the client id while wire messages are mapped', async () => {
  const { context, link, parsed, handled, wire } = client();
  await context.ocExtensions.load({});
  context.ocExtensions.started({ connection: link });
  context.oc.mapIds({ receive: (id) => id + 100 });
  assert.equal(context.oc.injectRaw(5, [1, 2]), 1);
  wire(5);
  assert.deepEqual(parsed, [5, 105]);
  assert.deepEqual(handled, [5]);
});

test('inject and sendRaw refuse to work before the game can use them', async () => {
  const { context, link, written } = client();
  await context.ocExtensions.load({});
  context.ocExtensions.started({});
  assert.throws(() => context.oc.inject('Ping'), /^Error: oc: nothing can be injected/);
  context.ocExtensions.started({ connection: link });
  assert.equal(context.oc.sendRaw(7, [1]), false);
  context.__ocKey = '';
  assert.equal(context.oc.sendRaw(7, [1]), true);
  assert.deepEqual([...written[0]], [0, 0, 0, 3, 0, 7, 1]);
});

test('the loading screen hears message names until it stops listening', async () => {
  const { context, wire } = client();
  const heard = [];
  const stop = context.ocExtensions.names((way, name) => heard.push([way, name]));
  wire(5);
  wire(9);
  stop();
  wire(5);
  assert.deepEqual(heard, [['in', 'PingEvent'], ['in', '9']]);
});

test('the loading screen hears sent message names only when the send went out', () => {
  const { context, link } = client();
  const heard = [];
  const stop = context.ocExtensions.names((way, name) => heard.push([way, name]));
  class PongComposer {
    getMessageArray() {
      return [];
    }
  }
  assert.equal(link.send(new PongComposer()), true);
  link.refuse = true;
  assert.equal(link.send(new PongComposer()), false);
  stop();
  assert.deepEqual(heard, [['out', 'PongComposer']]);
});

test('sendRaw writes nothing to a disposed link or a closed socket', async () => {
  const { context, link, written } = client();
  await context.ocExtensions.load({});
  context.ocExtensions.started({ connection: link });
  context.__ocKey = '';
  link.disposed = true;
  assert.equal(context.oc.sendRaw(7, [1]), false);
  link.disposed = false;
  link.$socket.connected = false;
  assert.equal(context.oc.sendRaw(7, [1]), false);
  assert.deepEqual(written, []);
});

test('wrapping something that is not a method names the class, not its source', () => {
  const { context } = client();
  class Thing {
    get value() {
      return 1;
    }
  }
  Thing.prototype.field = 3;
  return context.ocExtensions.load({}).then(() => assert.throws(() => context.oc.wrap(Thing, 'field', () => {}), /^Error: oc: Thing\.field is not a method$/));
});

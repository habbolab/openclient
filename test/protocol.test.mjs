import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const srcFile = (rel) => readFileSync(new URL(`../src/code/${rel}`, import.meta.url), 'utf8');

const load = (extra = '', files = []) => {
  const context = {
    __name: (fn, name) => Object.defineProperty(fn, 'name', { value: name, configurable: true }),
    IPreEncryptionMessage: class {},
    ClientPlatformEnum: { HTML: 0, WIN: 1, MACOS: 2, LINUX: 3, UNKNOWN: 4 },
    ClientDeviceCategoryEnum: { DESKTOP: 1 },
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(`${srcFile('openclient/protocol.js')}\nglobalThis.ocProtocol = ocProtocol;`, context);
  if (extra) vm.runInContext(extra, context);
  for (const [rel, exportName] of files) {
    const code = srcFile(rel);
    const tail = exportName ? `\nglobalThis.${exportName} = ${exportName};` : '';
    vm.runInContext(`${code}${tail}`, context);
  }
  return context;
};

test('a protocol file with an unusable subprotocol is refused before it can break the connection', () => {
  const context = load();
  for (const subprotocol of ['', 'two words', 7]) assert.throws(() => context.ocProtocol.apply({ format: 1, subprotocol }, 'p.json'), /subprotocol/);
  assert.equal(context.__ocProtocol, undefined);
  context.ocProtocol.apply({ format: 1, subprotocol: 'habbo-classic' }, 'p.json');
  assert.equal(context.__ocProtocol.subprotocol, 'habbo-classic');
});

test('ClientHelloMessageComposer passes string capabilities from the protocol file', () => {
  const ctx = load('', [['game/communication/messages/outgoing/handshake/ClientHelloMessageComposer.js', 'ClientHelloMessageComposer']]);
  const defMsg = [...new ctx.ClientHelloMessageComposer().getMessageArray()];
  assert.match(defMsg[0], /^\d+_classic-js-/);
  assert.ok(defMsg.includes('avatar_collectibles'));

  ctx.ocProtocol.apply({
    format: 1,
    hello: {
      release: '140_classic-js-017c98ab5911',
      type: 'FLASH34',
      capabilities: ['avatar_collectibles', '', 42, 'trax_playlist_machine_id'],
    },
  }, '140.json');
  const msg = [...new ctx.ClientHelloMessageComposer().getMessageArray()];
  assert.deepEqual(msg, ['140_classic-js-017c98ab5911', 'FLASH34', 0, 1, 2, 'avatar_collectibles', 'trax_playlist_machine_id']);
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const load = () => {
  const context = {};
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(`${readFileSync(new URL('../src/code/openclient/protocol.js', import.meta.url), 'utf8')}\nglobalThis.ocProtocol = ocProtocol;`, context);
  return context;
};

test('a protocol file with an unusable subprotocol is refused before it can break the connection', () => {
  const context = load();
  for (const subprotocol of ['', 'two words', 7]) assert.throws(() => context.ocProtocol.apply({ format: 1, subprotocol }, 'p.json'), /subprotocol/);
  assert.equal(context.__ocProtocol, undefined);
  context.ocProtocol.apply({ format: 1, subprotocol: 'habbo-classic' }, 'p.json');
  assert.equal(context.__ocProtocol.subprotocol, 'habbo-classic');
});

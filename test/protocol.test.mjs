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
    PlayListEntry: class {
      constructor(id, length, name, creator) {
        Object.assign(this, { id, length, name, creator });
      }
    },
    RoomChatSettings: {
      CHAT_MODE_FREE_FLOW: 0,
      CHAT_BUBBLE_WIDTH_NORMAL: 0,
      CHAT_SCROLL_SPEED_NORMAL: 0,
    },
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

const makeReader = (tokens) => {
  const sizes = tokens.map(([kind, val]) => (kind === 'i' ? 4 : kind === 'b' ? 1 : 2 + Buffer.byteLength(String(val))));
  let pos = 0;
  let remaining = sizes.reduce((a, b) => a + b, 0);
  const take = (expected) => {
    assert.ok(pos < tokens.length, `Unexpected EOF reading ${expected}`);
    const [kind, val] = tokens[pos];
    assert.equal(kind, expected, `Expected ${expected} at token #${pos}, got ${kind}`);
    remaining -= sizes[pos++];
    return val;
  };
  return {
    get bytesAvailable() { return remaining; },
    readInteger: () => take('i'),
    readString: () => take('s'),
    readBoolean: () => take('b'),
  };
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
  assert.equal(defMsg[0], '134_classic-js-ed9b3b419657');
  assert.equal(defMsg[4], 5);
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

test('SelfDonateItemMessageComposer and WiredSetPreferencesMessageComposer match 134..137 and 138..140 wire layouts', () => {
  const ctx = load('', [
    ['game/communication/messages/outgoing/userdefinedroomevents/wiredtrading/misc/SelfDonateItemMessageComposer.js', 'SelfDonateItemMessageComposer'],
    ['game/communication/messages/outgoing/userdefinedroomevents/wiredmenu/WiredSetPreferencesMessageComposer.js', 'WiredSetPreferencesMessageComposer'],
  ]);

  assert.deepEqual([...new ctx.SelfDonateItemMessageComposer(false, 12, null, 3).getMessageArray()], [false, 12, '', 3]);
  assert.deepEqual([...new ctx.WiredSetPreferencesMessageComposer(true, false, true, true, false, 2).getMessageArray()], [true, false, true, 0, true, false, 2]);

  ctx.ocProtocol.apply({ format: 1, hello: { release: '137_classic-js-bc4f889fbe6f' } }, '137.json');
  assert.deepEqual([...new ctx.SelfDonateItemMessageComposer(false, 12, null, 3).getMessageArray()], [false, 12, '', 3]);
  assert.deepEqual([...new ctx.WiredSetPreferencesMessageComposer(true, false, true, true, false, 2).getMessageArray()], [true, false, true, 0, true, false, 2]);

  ctx.ocProtocol.apply({ format: 1, hello: { release: '140_classic-js-017c98ab5911' } }, '140.json');
  assert.deepEqual([...new ctx.SelfDonateItemMessageComposer(false, 12, null, 3).getMessageArray()], [false, 12, '', 3, '']);
  assert.deepEqual([...new ctx.SelfDonateItemMessageComposer(false, 12, 'p1', 3, 'code').getMessageArray()], [false, 12, 'p1', 3, 'code']);
  assert.deepEqual([...new ctx.WiredSetPreferencesMessageComposer(true, false, true, true, false, 2).getMessageArray()], [true, false, true, 0, false, false, 2]);
});

test('MemberData handles TYPE_INVITED (5) invitationId in multi-entry streams without desyncing', () => {
  const ctx = load('', [['game/communication/messages/incoming/users/MemberData.js', 'MemberData']]);
  const r140 = makeReader([
    ['i', 0], ['i', 1], ['s', 'Owner'], ['s', 'fig1'], ['s', '2020'],
    ['i', 5], ['i', 2], ['s', 'InvitedUser'], ['s', 'fig2'], ['s', '2026'], ['i', 999],
    ['i', 2], ['i', 3], ['s', 'Member'], ['s', 'fig3'], ['s', '2021'],
  ]);
  const m0 = new ctx.MemberData(r140);
  const m1 = new ctx.MemberData(r140);
  const m2 = new ctx.MemberData(r140);
  assert.equal(r140.bytesAvailable, 0);
  assert.equal(m0.owner, true);
  assert.equal(m0.member, true);
  assert.equal(m1.invited, true);
  assert.equal(m1.member, false);
  assert.equal(m1.invitationId, 999);
  assert.equal(m2.member, true);
  assert.equal(m2.userId, 3);

  const r134 = makeReader([['i', 4], ['i', 9], ['s', 'Blocked'], ['s', 'fig'], ['s', '2019']]);
  const mb = new ctx.MemberData(r134);
  assert.equal(r134.bytesAvailable, 0);
  assert.equal(mb.blocked, true);
  assert.equal(mb.member, false);
  assert.equal(mb.invited, false);
  assert.equal(mb.invitationId, 0);
});

test('WiredContext consumes 140 metadata types 9..13 without desyncing trailing stuffIds', () => {
  const stubs = `
    var AllVariablesInRoom = class {}, VariableInfoAndHolders = class {}, VariableInfoAndValue = class {},
        SharedVariableList = class {}, VariableList = { createFromMessage: () => ({}) },
        SharedGlobalPlaceholderList = class {}, TextPlaceholders = class {}, VariableLeaderboardContext = class {};
  `;
  const ctx = load(stubs, [
    ['game/communication/messages/incoming/userdefinedroomevents/wiredcontext/WiredContextType.js', 'WiredContextType'],
    ['game/communication/messages/incoming/userdefinedroomevents/wiredcontext/WiredContext.js', 'WiredContext'],
  ]);
  const reader = makeReader([
    ['i', 5],
    ['i', 9], ['i', 2], ['i', 10], ['s', 'Group A'], ['i', 20], ['s', 'Group B'],
    ['i', 10], ['i', 2], ['s', '/a'], ['s', '/b'],
    ['i', 11], ['i', 1], ['i', 7], ['s', 'Item'], ['b', true],
    ['i', 12], ['b', false],
    ['i', 13], ['i', 3], ['i', 101], ['i', 102], ['i', 103],
    // trailing stuffIds list as in WiredFurni*Event
    ['i', 2], ['i', 555], ['i', 666],
  ]);
  new ctx.WiredContext(reader);
  const stuffCount = reader.readInteger();
  const stuffIds = Array.from({ length: stuffCount }, () => reader.readInteger());
  assert.deepEqual(stuffIds, [555, 666]);
  assert.equal(reader.bytesAvailable, 0);
});

test('extended 140 incoming parsers remain backwards-compatible with 134 and consume 140 fields cleanly', () => {
  const ctx = load('', [
    ['game/communication/messages/parser/sound/PlayListMessageParser.js', 'PlayListMessageParser'],
    ['game/communication/messages/parser/preferences/AccountPreferencesParser.js', 'AccountPreferencesParser'],
    ['game/communication/messages/parser/room/session/ConfigurationItemStatesMessageParser.js', 'ConfigurationItemStatesMessageParser'],
    ['game/communication/messages/parser/userdefinedroomevents/WiredEnvironmentMessageParser.js', 'WiredEnvironmentMessageParser'],
    ['game/communication/messages/parser/userdefinedroomevents/WiredClickUserResponseMessageParser.js', 'WiredClickUserResponseMessageParser'],
  ]);

  const pl134 = new ctx.PlayListMessageParser();
  const rPl134 = makeReader([['i', 1], ['i', 1], ['i', 10], ['i', 120], ['s', 'Song'], ['s', 'DJ']]);
  assert.equal(pl134.parse(rPl134), true);
  assert.equal(pl134.furniId, -1);
  assert.equal(rPl134.bytesAvailable, 0);

  const pl140 = new ctx.PlayListMessageParser();
  const rPl140 = makeReader([['i', 1], ['i', 1], ['i', 10], ['i', 120], ['s', 'Song'], ['s', 'DJ'], ['i', 888]]);
  assert.equal(pl140.parse(rPl140), true);
  assert.equal(pl140.furniId, 888);
  assert.equal(rPl140.bytesAvailable, 0);

  const ap140 = new ctx.AccountPreferencesParser();
  const rAp140 = makeReader([
    ['i', 50], ['i', 60], ['i', 70], ['b', false], ['b', true], ['b', false], ['i', 1], ['i', 2],
    ['b', true], ['b', false], ['b', true], ['i', 0], ['b', false],
    ['b', true], ['s', 'dark'], ['i', 1], ['i', 0], ['i', 0], ['i', 0], ['i', 1],
    ['i', 2], ['i', 80],
  ]);
  assert.equal(ap140.parse(rAp140), true);
  assert.equal(ap140.keyboardLayout, 2);
  assert.equal(ap140.wiredVolume, 80);
  assert.equal(rAp140.bytesAvailable, 0);

  const cis140 = new ctx.ConfigurationItemStatesMessageParser();
  const rCis140 = makeReader([['b', true], ['b', false], ['b', true], ['b', false], ['b', true], ['b', false]]);
  assert.equal(cis140.parse(rCis140), true);
  assert.equal(rCis140.bytesAvailable, 0);

  const we134 = new ctx.WiredEnvironmentMessageParser();
  const rWe134 = makeReader([['b', true], ['i', 1], ['s', 'ach1']]);
  assert.equal(we134.parse(rWe134), true);
  assert.equal(rWe134.bytesAvailable, 0);

  const we140 = new ctx.WiredEnvironmentMessageParser();
  const rWe140 = makeReader([['b', true], ['i', 1], ['s', 'ach1'], ['i', 2], ['s', 'x1'], ['s', 'x2'], ['b', true]]);
  assert.equal(we140.parse(rWe140), true);
  assert.equal(rWe140.bytesAvailable, 0);

  const wcu134 = new ctx.WiredClickUserResponseMessageParser();
  const rWcu134 = makeReader([['i', 3], ['b', true]]);
  assert.equal(wcu134.parse(rWcu134), true);
  assert.equal(rWcu134.bytesAvailable, 0);

  const wcu140 = new ctx.WiredClickUserResponseMessageParser();
  const rWcu140 = makeReader([['i', 3], ['b', true], ['i', 2], ['i', 1], ['s', 'Opt A'], ['b', false], ['i', 2], ['s', 'Opt B'], ['b', true]]);
  assert.equal(wcu140.parse(rWcu140), true);
  assert.equal(rWcu140.bytesAvailable, 0);
});

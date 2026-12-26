import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const load = () => {
  const context = {};
  vm.runInNewContext(readFileSync(new URL('../extensions/start/start.js', import.meta.url), 'utf8'), context);
  return context.startPage;
};
const { HOTELS: hotels, parse, session, order, knownVersions, target, versionChoices, ownKey, ownCache, clearKeys, clearCaches } = load();
const plain = (value) => JSON.parse(JSON.stringify(value));
const HOTELS = plain(hotels);
const TICKET = '0123456789abcdef-0123.v4';

test('a bare ticket parses without a hotel', () => {
  assert.deepEqual(plain(parse(TICKET)), { ticket: TICKET, hotel: null });
  assert.deepEqual(plain(parse(`  ${TICKET}\n`)), { ticket: TICKET, hotel: null });
});

test('the hh prefix picks the hotel, and server codes map to their hotel', () => {
  assert.equal(parse(`hhnl.${TICKET}`).hotel, 'nl');
  assert.equal(parse(`HHDE.${TICKET}`).hotel, 'de');
  assert.equal(parse(`hhus.${TICKET}`).hotel, 'com');
  assert.equal(parse(`hhbr.${TICKET}`).hotel, 'com.br');
  assert.equal(parse(`hhtr.${TICKET}`).hotel, 'com.tr');
  assert.equal(parse(`hhxx.${TICKET}`).hotel, null);
  assert.equal(parse(`hhnl.${TICKET}`).ticket, TICKET);
});

test('anything after the version is dropped from the ticket', () => {
  assert.equal(parse(`hhfi.${TICKET}.extra-bits`).ticket, TICKET);
});

test('text that is not a ticket does not parse', () => {
  for (const text of ['', 'hello', '0123456789abcdef', 'short.v4', `${'a'.repeat(121)}.v4`, `${TICKET.slice(0, -3)}.vx`, `hh.${TICKET}`, `ticket ${TICKET}`]) assert.equal(parse(text), null, text);
});

test('a session points at the hotel game server, site and gamedata', () => {
  const source = 'https://habbolab.github.io/gamedata/{hotel}';
  assert.deepEqual(plain(session('com', 't', { source })), {
    server: 'hhus',
    ticket: 't',
    websocketUrl: 'wss://game-us.habbo.com:30001/websocket',
    websiteUrl: 'https://www.habbo.com',
    gamedataUrl: 'https://habbolab.github.io/gamedata/com',
  });
  assert.deepEqual(plain(session('com.br', 't', { source })), {
    server: 'hhbr',
    ticket: 't',
    websocketUrl: 'wss://game-br.habbo.com:30001/websocket',
    websiteUrl: 'https://www.habbo.com.br',
    gamedataUrl: 'https://habbolab.github.io/gamedata/br',
  });
  assert.equal(session('nl', '', { host: 'relay.example:9/{hotel}' }).websocketUrl, 'wss://relay.example:9/nl/websocket');
  assert.equal('gamedataUrl' in session('nl', ''), false);
});

test('every hotel gets its own server', () => {
  const servers = HOTELS.map((hotel) => session(hotel, '').server);
  assert.equal(new Set(servers).size, HOTELS.length);
  for (const hotel of HOTELS) assert.equal(parse(`${session(hotel, '').server}.${TICKET}`).hotel, hotel);
});

test('hotels are tried last used first, then by language, then the rest', () => {
  assert.deepEqual(plain(order('en-US')), HOTELS);
  assert.deepEqual(plain(order('pt-BR')).slice(0, 2), ['com.br', 'com']);
  assert.deepEqual(plain(order('nl-NL', 'fi')).slice(0, 3), ['fi', 'nl', 'com']);
  assert.deepEqual(plain(order(undefined, 'nowhere')), HOTELS);
  assert.equal(order('de', 'de').length, HOTELS.length);
});

test('versions.json keeps only release numbers', () => {
  assert.equal(knownVersions(null), null);
  assert.equal(knownVersions('text'), null);
  assert.deepEqual(plain(knownVersions({ hotels: { com: 145, br: '144', sandbox: 'beta' }, protocols: [143, '144', 'x'] })), {
    hotels: { com: '145', br: '144' },
    protocols: ['143', '144'],
  });
  assert.deepEqual(plain(knownVersions({ hotels: [], protocols: 'no' })), { hotels: {}, protocols: [] });
});

const BUILT = { major: '145', shipped: ['145', '140'] };
const KNOWN = { hotels: { com: '147', nl: '146', br: '139', sandbox: '148' }, protocols: ['143', '146', '147'] };

test('auto takes the release the hotel runs, from the mirror when it has it', () => {
  assert.deepEqual(plain(target('com', 'auto', KNOWN, BUILT)), { major: '147' });
  assert.deepEqual(plain(target('nl', 'auto', KNOWN, BUILT)), { major: '146' });
  assert.deepEqual(plain(target('com', undefined, KNOWN, BUILT)), { major: '147' });
});

test('beta takes the sandbox release, or the closest one below it', () => {
  assert.deepEqual(plain(target('sandbox', 'beta', KNOWN, BUILT)), { major: '147', built: false, wanted: '148' });
});

test('a release the mirror lacks falls back to a shipped one, then to the closest older one', () => {
  assert.deepEqual(plain(target('com', '145', KNOWN, BUILT)), { major: '145', built: true });
  assert.deepEqual(plain(target('com', '144', KNOWN, BUILT)), { major: '143', built: false, wanted: '144' });
  assert.deepEqual(plain(target('com', '142', KNOWN, BUILT)), { major: '140', built: true, wanted: '142' });
  assert.deepEqual(plain(target('com.br', 'auto', KNOWN, BUILT)), { major: '145', built: true, wanted: '139' });
});

test('with no versions known, auto uses the built-in release', () => {
  assert.deepEqual(plain(target('com', 'auto', null, BUILT)), { major: '145', built: true, wanted: '' });
});

test('built: picks a shipped protocol, or the built-in one when it is not shipped', () => {
  assert.deepEqual(plain(target('com', 'built:140', KNOWN, BUILT)), { major: '140', built: true });
  assert.deepEqual(plain(target('com', 'built:99', KNOWN, BUILT)), { major: '145', built: true });
});

test('the version picker leads with public and beta, then every other release from new to old', () => {
  const choices = (hotel, known) => plain(versionChoices(hotel, known, BUILT)).map(({ value, major, kind }) => `${kind} ${major} ${value}`);
  assert.deepEqual(choices('com', { ...KNOWN, protocols: ['143', '146', '147', '148'] }), [
    'public 147 auto', 'beta 148 beta', 'older 146 146', 'older 145 built:145', 'older 143 143', 'older 140 built:140',
  ]);
  assert.deepEqual(choices('nl', { hotels: { nl: '146' }, protocols: ['146'] }), ['public 146 auto', 'older 145 built:145', 'older 140 built:140']);
  assert.deepEqual(choices('com', null), ['public 145 auto', 'older 140 built:140']);
});

test('clearing storage only touches what openclient and the client keep', () => {
  for (const key of ['openclient.start', 'openclient.start.trying', 'openclient.ext.packets', 'openclient.settings', 'habbo.classic.graphics.renderer', 'habbo-air-cache:bundles/x.swf', 'fuselogin']) assert.ok(ownKey(key), key);
  for (const key of ['openglaze.draft', 'other-project', 'fuselogin2', 'xopenclient.start', 'habbolab']) assert.ok(!ownKey(key), key);
  assert.ok(ownCache('openclient-assets'));
  assert.ok(!ownCache('openglaze'));
});

const OWN = ['openclient.start', 'openclient.settings', 'habbo.classic.graphics.renderer', 'habbo-air-cache:bundles/x.swf', 'fuselogin'];
const OTHERS = ['openglaze.draft', 'fuselogin2', 'xopenclient.start', 'habbolab'];

test('clearing storage removes every own key of a storage and keeps the rest', () => {
  const entries = new Map([...OWN, ...OTHERS].sort().map((key) => [key, 'x']));
  const storage = {
    get length() {
      return entries.size;
    },
    key: (at) => [...entries.keys()][at] ?? null,
    removeItem: (key) => entries.delete(key),
  };
  clearKeys(storage);
  assert.deepEqual([...entries.keys()], [...OTHERS].sort());
  clearKeys(storage);
  assert.equal(entries.size, OTHERS.length);
});

test('clearing the cache deletes only the caches of openclient', async () => {
  const names = new Set(['openclient-assets', 'openclient-sdk', 'openglaze', 'other']);
  await clearCaches({ keys: async () => [...names], delete: async (name) => names.delete(name) });
  assert.deepEqual([...names], ['openglaze', 'other']);
});

test('the page does nothing else when loaded without the client', () => {
  const context = {};
  vm.runInNewContext(readFileSync(new URL('../extensions/start/start.js', import.meta.url), 'utf8'), context);
  assert.deepEqual(Object.keys(context), ['startPage']);
});

test('a program that brings a session goes in without the start page, and hears how it goes', async () => {
  const [heard, reports] = [{}, []];
  let used = null;
  const context = {
    URL, URLSearchParams, AbortSignal, console, setTimeout,
    location: { search: '' },
    localStorage: { getItem: () => null },
    fetch: async (address) => ({ ok: true, json: async () => (String(address).endsWith('versions.json') ? { hotels: { nl: '147', sandbox: '148' }, protocols: ['147', '148'] } : { from: String(address) }) }),
    openclientLaunch: { hotel: 'sandbox', version: 'beta', session: { server: 'hhs1', ticket: TICKET, websocketUrl: 'wss://game-s1.habbo.com:30001/websocket' }, report: (state) => reports.push(state) },
    oc: {
      base: () => '',
      release: { config: { habbo: '147_a', gamedata: 'https://copy.test/{hotel}' }, script: 'https://client.test/launcher.js' },
      ready: (action) => (context.ready = action()),
      onMessage: (name, action) => (heard[name] = action),
      useProtocol: (protocol, name) => (used = name),
    },
  };
  vm.runInNewContext(readFileSync(new URL('../extensions/start/start.js', import.meta.url), 'utf8'), context);
  await context.ready;
  assert.equal(used, 'protocols/148.json');
  assert.deepEqual(plain(context.__GAME_SESSION__), { gamedataUrl: 'https://copy.test/sandbox', server: 'hhs1', ticket: TICKET, websocketUrl: 'wss://game-s1.habbo.com:30001/websocket' });
  heard.AuthenticationOK();
  heard.DisconnectReason();
  assert.deepEqual(reports, ['in', 'out']);
});

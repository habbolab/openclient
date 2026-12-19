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

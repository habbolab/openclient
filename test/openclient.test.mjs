import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readHab, writeHab } from '../tools/hab.mjs';
import { unpack } from '../tools/assets.mjs';
import { compile } from '../tools/compile.mjs';
import { bundleName } from '../tools/names.mjs';
import { publicFields } from '../tools/public-fields.mjs';
import vm from 'node:vm';

const here = fileURLToPath(new URL('..', import.meta.url));

const SOURCE_JS = '// drop-this-comment\nfunction launcherEntry(theParameterName) {\n  let theReadableLocal = theParameterName * 2;\n  return theReadableLocal + 1;\n}\nglobalThis.launcherEntry = launcherEntry;\n';

const tree = (at) => {
  mkdirSync(at, { recursive: true });
  for (const file of ['openclient.mjs', 'package.json']) copyFileSync(join(here, file), join(at, file));
  for (const dir of ['tools', 'src/icon']) cpSync(join(here, dir), join(at, dir), { recursive: true });
  writeFileSync(join(at, 'src', 'release-readme.md'), '# for the receiver\n');
  mkdirSync(join(at, 'src', 'sdk'), { recursive: true });
  writeFileSync(join(at, 'src', 'sdk', 'order.txt'), 'core.js\n');
  writeFileSync(join(at, 'src', 'sdk', 'core.js'), '');
  symlinkSync(join(here, 'node_modules'), join(at, 'node_modules'));
  mkdirSync(join(at, 'src', 'code'), { recursive: true });
  writeFileSync(join(at, 'src', 'code', 'order.txt'), 'launcher.js\n');
  writeFileSync(join(at, 'src', 'code', 'licenses.txt'), 'the licences\n');
  writeFileSync(join(at, 'src', 'code', 'launcher.js'), SOURCE_JS);
  writeFileSync(join(at, 'src', 'index.html'), '<script type="module" src="./launcher.js"></script>');
};
const bundle = (at, name, entries, manifest = '') => unpack(writeHab({ meta: { format: 'hab', version: 1, name, manifest }, entries }), join(at, 'src', 'assets', name));
const DAY = '2026.01.02';
const run = (client, ...args) => spawnSync('node', [join(client, 'openclient.mjs'), ...args], { encoding: 'utf8', env: { ...process.env, OC_BUILD_DAY: DAY } });
const releaseOf = (client) => run(client, 'path').stdout.trim();
const scratch = (t) => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'openclient-')));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};

test('a source tree builds release/openclient.<day>.<n>: the launcher, the page, what the web reads', (t) => {
  const dir = scratch(t);
  tree(dir);
  const r = run(dir, 'build', '--zip');
  assert.equal(r.status, 0, r.stderr);
  const out = releaseOf(dir);
  assert.deepEqual(readdirSync(out).sort(), ['README.md', 'bundles', 'client.json', 'extensions', 'icons', 'index.html', 'launcher.js', 'sdk']);
  const { builtAt, ...settings } = JSON.parse(readFileSync(join(out, 'client.json'), 'utf8'));
  assert.deepEqual(settings, { format: 1, gamedata: 'https://habbolab.github.io/gamedata/{hotel}', release: `openclient.${DAY}.1`, sdk: ['core.js'], extensions: {} });
  assert.match(builtAt, /^\d{4}-\d\d-\d\dT/);
  assert.ok(existsSync(`${out}.zip`));
});

test('the release ships every icon of src/icon in icons/', (t) => {
  const dir = scratch(t);
  tree(dir);
  assert.equal(run(dir, 'build').status, 0);
  const game = releaseOf(dir);
  assert.deepEqual(readdirSync(join(game, 'icons')).sort(), readdirSync(join(here, 'src', 'icon')).sort());
  for (const file of readdirSync(join(here, 'src', 'icon'))) assert.deepEqual(readFileSync(join(game, 'icons', file)), readFileSync(join(here, 'src', 'icon', file)));
});

test('the launcher is compiled: minified, no comments, locals mangled, globals kept, the licences at its end', (t) => {
  const dir = scratch(t);
  tree(dir);
  const r = run(dir, 'build');
  assert.equal(r.status, 0, r.stderr);
  const out = releaseOf(dir);
  const js = readFileSync(join(out, 'launcher.js'), 'utf8');
  assert.equal(js.includes('drop-this-comment'), false, 'comments must not survive');
  assert.equal(js.includes('theReadableLocal'), false, 'readable locals must be mangled away');
  assert.match(js, /globalThis\.launcherEntry/, 'the global contract must be kept');
  assert.match(js, /\/\*! the licences\n\*\/\n$/);
  assert.equal(js.split('\n').length, 4, 'one line of code, then the licence comment');
  assert.equal(spawnSync('node', ['--check', join(out, 'launcher.js')]).status, 0, 'the launcher must parse');
  assert.equal('readable' in JSON.parse(readFileSync(join(out, 'client.json'), 'utf8')), false);
});

test('--readable leaves the launcher unminified and marks the build so', (t) => {
  const dir = scratch(t);
  tree(dir);
  const r = run(dir, 'build', '--readable');
  assert.equal(r.status, 0, r.stderr);
  const out = releaseOf(dir);
  assert.match(readFileSync(join(out, 'launcher.js'), 'utf8'), /let theReadableLocal = theParameterName \* 2;/);
  assert.equal(JSON.parse(readFileSync(join(out, 'client.json'), 'utf8')).readable, true);
});

test('a build is named by its day and the count of that day, and path and --version name the last one', (t) => {
  const dir = scratch(t);
  tree(dir);
  assert.equal(run(dir, 'build').status, 0);
  assert.equal(run(dir, '--version').stdout.trim(), `openclient.${DAY}.1`);
  assert.equal(run(dir, 'path').stdout.trim(), join(dir, 'release', `openclient.${DAY}.1`));
  assert.equal(run(dir, 'build').status, 0);
  assert.equal(run(dir, '--version').stdout.trim(), `openclient.${DAY}.2`, 'every build of the day gets the next number');
  assert.equal(realpathSync(join(dir, 'release', 'current')), join(dir, 'release', `openclient.${DAY}.2`));
  assert.equal(run(dir, 'build', '--out', join(dir, 'elsewhere')).status, 0);
  assert.equal(JSON.parse(readFileSync(join(dir, 'elsewhere', 'client.json'), 'utf8')).release, `openclient.${DAY}.dev`);
  assert.equal(run(dir, '--version').stdout.trim(), `openclient.${DAY}.2`, 'a build into another folder is not counted');
  const later = spawnSync('node', [join(dir, 'openclient.mjs'), 'build'], { encoding: 'utf8', env: { ...process.env, OC_BUILD_DAY: '2026.01.03' } });
  assert.equal(later.status, 0, later.stderr);
  assert.equal(run(dir, '--version').stdout.trim(), 'openclient.2026.01.03.1', 'a new day starts at 1 again');
});

test('client.json ships without a key, and the launcher knows the bundles that ship with it', (t) => {
  const dir = scratch(t);
  tree(dir);
  mkdirSync(join(dir, 'src', 'include', 'TileCursor'), { recursive: true });
  unpack(writeHab({ meta: { format: 'hab', version: 1, name: 'cursor', manifest: '' }, entries: [] }), join(dir, 'src', 'include', 'TileCursor'));
  writeFileSync(join(dir, 'src', 'code', 'launcher.js'), `${SOURCE_JS}globalThis.bundles = __OC_BUNDLES__;\n`);
  const r = run(dir, 'build');
  assert.equal(r.status, 0, r.stderr);
  const out = releaseOf(dir);
  assert.equal('key' in JSON.parse(readFileSync(join(out, 'client.json'), 'utf8')), false);
  assert.match(readFileSync(join(out, 'launcher.js'), 'utf8'), /\["TileCursor"\]/);
  assert.deepEqual(readdirSync(join(out, 'bundles')), ['tile-cursor.hab']);
});

test('each asset folder becomes a bundle under its own name, with its entries in order', (t) => {
  const dir = scratch(t);
  tree(dir);
  bundle(dir, 'room-content', [{ name: 'a_txt', mimeType: 'text/plain', data: Buffer.from('one\n') }, { name: 'b_png', mimeType: 'image/png', data: Buffer.from([1, 2]), params: { offset: '1,2' } }], '<m/>');
  writeFileSync(join(dir, 'src', 'assets', 'room-content', 'a.txt'), 'changed\n');
  const r = run(dir, 'build');
  assert.equal(r.status, 0, r.stderr);
  const out = releaseOf(dir);
  assert.deepEqual(readdirSync(join(out, 'bundles')), ['room-content.hab']);
  const packed = readHab(readFileSync(join(out, 'bundles', 'room-content.hab')));
  assert.equal(packed.meta.manifest, '<m/>');
  assert.deepEqual(packed.entries.map((e) => [e.name, e.data.toString('hex'), e.params]), [['a_txt', Buffer.from('changed\n').toString('hex'), undefined], ['b_png', '0102', { offset: '1,2' }]]);
});

test('the configuration bundle ships its development settings empty and the rest as it is', (t) => {
  const dir = scratch(t);
  tree(dir);
  const text = (name, value) => ({ name, mimeType: 'text/plain', data: Buffer.from(value) });
  const manifest = '<manifest><assets><asset name="development_configuration" /></assets></manifest>';
  bundle(dir, 'configuration-com', [text('development_configuration', 'login.user.0.pass=secret\n'), text('common_configuration', 'a=1\n'), text('localization_configuration', 'b=2\n')], manifest);
  const r = run(dir, 'build');
  assert.equal(r.status, 0, r.stderr);
  const packed = readHab(readFileSync(join(releaseOf(dir), 'bundles', 'configuration-com.hab')));
  assert.equal(packed.meta.manifest, manifest);
  assert.deepEqual(packed.entries.map((e) => [e.name, e.data.toString()]),
    [['development_configuration', ''], ['common_configuration', 'a=1\n'], ['localization_configuration', 'b=2\n']]);
});

test('--with puts an extension of this folder in the release, and the standard ones are always in', (t) => {
  const dir = scratch(t);
  tree(dir);
  mkdirSync(join(dir, 'extensions', 'mine'), { recursive: true });
  writeFileSync(join(dir, 'extensions', 'mine', 'extension.json'), '{"files":["a.js"]}');
  writeFileSync(join(dir, 'extensions', 'mine', 'a.js'), 'oc.wrap("Counter", "tally", (original) => original());');
  const settings = () => JSON.parse(readFileSync(join(releaseOf(dir), 'client.json'), 'utf8'));

  assert.equal(run(dir, 'build').status, 0);
  assert.deepEqual(settings().extensions, {});
  assert.deepEqual(readdirSync(join(releaseOf(dir), 'extensions')), []);

  assert.equal(run(dir, 'build', '--with', 'mine').status, 0);
  assert.deepEqual(settings().extensions, { mine: { files: ['a.js'] } });
  assert.deepEqual(readdirSync(join(releaseOf(dir), 'extensions', 'mine')), ['a.js']);
  const missing = run(dir, 'build', '--with', 'none');
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /is not an extension/);

  mkdirSync(join(dir, 'extensions', 'packets'), { recursive: true });
  writeFileSync(join(dir, 'extensions', 'packets', 'extension.json'), '{"name":"Packets","files":["packets.js"]}');
  writeFileSync(join(dir, 'extensions', 'packets', 'packets.js'), '');
  assert.equal(run(dir, 'build', '--with', 'mine').status, 0);
  assert.deepEqual(settings().extensions, { packets: { files: ['packets.js'], name: 'Packets' }, mine: { files: ['a.js'] } }, 'the packets extension is in every build');
  assert.equal(run(dir, 'build', '--without', 'packets').status, 0);
  assert.deepEqual(settings().extensions, {});
});

test('the source tree in this folder builds into a launcher that parses, with every build value filled in', { skip: !existsSync(join(here, 'src', 'code')) && 'no source tree' }, (t) => {
  const out = join(scratch(t), 'release');
  const r = run(here, 'build', '--out', out);
  assert.equal(r.status, 0, r.stderr);
  const js = readFileSync(join(out, 'launcher.js'), 'utf8');
  assert.equal(js.includes('__OC_'), false, 'every build value must be filled in');
  assert.equal(spawnSync('node', ['--check', join(out, 'launcher.js')]).status, 0, 'the launcher must parse');
});

test('--out refuses a folder that holds something else, and rebuilds over an earlier build', (t) => {
  const dir = scratch(t);
  tree(dir);
  const foreign = join(dir, 'mine');
  mkdirSync(foreign);
  writeFileSync(join(foreign, 'notes.txt'), 'keep me');
  const refused = run(dir, 'build', '--out', foreign);
  assert.notEqual(refused.status, 0);
  assert.equal(readFileSync(join(foreign, 'notes.txt'), 'utf8'), 'keep me');
  writeFileSync(join(foreign, 'client.json'), '{}');
  assert.notEqual(run(dir, 'build', '--out', foreign).status, 0, 'a client.json alone does not make a build');
  assert.equal(readFileSync(join(foreign, 'notes.txt'), 'utf8'), 'keep me');
  assert.notEqual(run(dir, 'build', '--out', join(foreign, 'notes.txt')).status, 0);
  const target = join(dir, 'out');
  assert.equal(run(dir, 'build', '--out', target).status, 0);
  assert.equal(run(dir, 'build', '--out', target).status, 0, 'an earlier build may be replaced');
});

test('an extension ships the text of the layouts it lists in client.json', (t) => {
  const dir = scratch(t);
  tree(dir);
  mkdirSync(join(dir, 'extensions', 'mine'), { recursive: true });
  writeFileSync(join(dir, 'extensions', 'mine', 'extension.json'), '{"files":["a.js"],"layouts":["panel.xml","gone.xml"]}');
  writeFileSync(join(dir, 'extensions', 'mine', 'a.js'), '');
  writeFileSync(join(dir, 'extensions', 'mine', 'panel.xml'), '<layout name="panel"/>');
  assert.equal(run(dir, 'build', '--with', 'mine').status, 0);
  const { extensions } = JSON.parse(readFileSync(join(releaseOf(dir), 'client.json'), 'utf8'));
  assert.deepEqual(extensions.mine.layouts, { 'panel.xml': '<layout name="panel"/>' });
});

test('skin.js goes before html.js, or right after core.js', (t) => {
  const dir = scratch(t);
  tree(dir);
  bundle(dir, 'window-manager-com', []);
  for (const file of ['habbo_skin_ubuntu.png', 'habbo_blue_skin.png']) writeFileSync(join(dir, 'src', 'assets', 'window-manager-com', file), Buffer.from([1]));
  writeFileSync(join(dir, 'src', 'sdk', 'order.txt'), 'core.js\nui.js\n');
  writeFileSync(join(dir, 'src', 'sdk', 'ui.js'), '');
  assert.equal(run(dir, 'build').status, 0);
  assert.deepEqual(JSON.parse(readFileSync(join(releaseOf(dir), 'client.json'), 'utf8')).sdk, ['core.js', 'skin.js', 'ui.js']);
  writeFileSync(join(dir, 'src', 'sdk', 'order.txt'), 'core.js\nui.js\nhtml.js\n');
  writeFileSync(join(dir, 'src', 'sdk', 'html.js'), '');
  assert.equal(run(dir, 'build').status, 0);
  assert.deepEqual(JSON.parse(readFileSync(join(releaseOf(dir), 'client.json'), 'utf8')).sdk, ['core.js', 'ui.js', 'skin.js', 'html.js']);
});

test('patches fails on a patch without its end', (t) => {
  const dir = scratch(t);
  tree(dir);
  writeFileSync(join(dir, 'src', 'code', 'a.js'), '// patch 001-one\nx();\n// end patch 001-one\n');
  assert.equal(run(dir, 'patches').status, 0);
  writeFileSync(join(dir, 'src', 'code', 'b.js'), '// patch 002-two\ny();\n');
  const r = run(dir, 'patches');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /b\.js: patch 002-two has no end/);
});

test('the client names bundles as the build does', { skip: !existsSync(join(here, 'src', 'code')) && 'no source tree' }, () => {
  const code = join(here, 'src', 'code');
  const context = {};
  vm.runInNewContext(`${readFileSync(join(code, 'other', 'runtime', 'util', 'toKebabCase.js'), 'utf8').replace(/__name\(.*\);/, '')}; this.client = (name) => toKebabCase(name).replace(/^habbo-/, "");`, context);
  const folders = ['assets', 'include'].flatMap((from) => (existsSync(join(here, 'src', from)) ? readdirSync(join(here, 'src', from)) : []));
  for (const name of [...folders, 'HabboRoomContent', 'HabboLoaderUI', 'HabboSoundManagerFlash10Com']) assert.equal(context.client(name), bundleName(name), name);
  const built = new Set(folders.map((name) => `${bundleName(name)}.hab`));
  const files = spawnSync('grep', ['-rl', '// patch 056-neutral-bundle-names', code], { encoding: 'utf8' }).stdout.trim().split('\n');
  assert.ok(files.length > 20);
  for (const file of files) for (const [, name] of readFileSync(file, 'utf8').matchAll(/"\.\/bundles\/([\w-]+\.hab)"/g)) assert.ok(built.has(name), `${file}: ${name} is not built`);
});

const extensionHelpers = (name, global) => {
  const context = {};
  vm.runInNewContext(readFileSync(join(here, 'extensions', name, `${name}.js`), 'utf8'), context);
  return context[global];
};
const plain = (value) => JSON.parse(JSON.stringify(value));

test('the repeater keeps its interval in bounds and its total rate under the cap', () => {
  const { MAX_PER_SECOND, repeatPlan, perSecond, roomFor } = extensionHelpers('packets', 'packetsWindow');
  assert.deepEqual(plain(repeatPlan('250', '3')), { every: 250, times: 3 });
  assert.deepEqual(plain(repeatPlan(5, -2)), { every: 100, times: 0 });
  assert.deepEqual(plain(repeatPlan('soon', 'x')), { every: 1000, times: 0 });
  assert.equal(repeatPlan(1e12, 0).every, 24 * 60 * 60 * 1000);
  assert.equal(perSecond([{ every: 100 }, { every: 500 }]), 12);
  assert.ok(roomFor([], 100));
  assert.ok(roomFor([{ every: 100 }], 100));
  assert.ok(!roomFor([{ every: 100 }, { every: 100 }], 100));
  assert.ok(!roomFor(Array.from({ length: MAX_PER_SECOND }, () => ({ every: 1000 })), 1000));
});

test('the packet window hides more with each spam level and compares packets by their field kinds', () => {
  const { spamOf, signature } = extensionHelpers('packets', 'packetsWindow');
  assert.equal(spamOf('off').size, 0);
  assert.ok(spamOf('low').has('Ping'));
  assert.ok(!spamOf('low').has('UserTyping'));
  assert.ok(spamOf('high').has('Ping') && spamOf('high').has('UserTyping'));
  assert.equal(signature([['i', 3], ['s', 'x'], ['b', true]]), 'isb');
  assert.equal(signature(null), '');
});

test('the openclient window tells an extension status and its update line', () => {
  const { statusOf, countsOf, updateLine } = extensionHelpers('settings', 'settingsWindow');
  const updates = { b: { version: '2.0.0' } };
  assert.deepEqual(plain(statusOf({ id: 'a', enabled: false, errors: [{ message: 'x' }] }, updates)), ['Turned off', '999999']);
  assert.deepEqual(plain(statusOf({ id: 'a', errors: [{ message: 'one' }, { message: 'two' }] }, updates)), ['2 errors: two', 'c0392b']);
  assert.deepEqual(plain(statusOf({ id: 'b' }, updates)), ['Update ready: version 2.0.0', 'c27c0e']);
  assert.deepEqual(plain(statusOf({ id: 'c' }, updates)), ['Running', '3f9b4c']);
  assert.equal(countsOf([{ id: 'a', enabled: false }, { id: 'b', errors: [{}] }, { id: 'c' }], updates), '3 installed, 2 running, 1 with errors, 1 to update.');
  assert.equal(countsOf([], {}), '0 installed, 0 running.');
  const seen = { checked: true, checkError: '' };
  assert.deepEqual(plain(updateLine({ builtIn: true }, null, seen)), { version: 'Comes with openclient', status: '', colour: '999999' });
  assert.deepEqual(plain(updateLine({ version: '1.0.0' }, { version: '2.0.0' }, seen)), { version: 'Version 2.0.0, you have 1.0.0', status: 'Update ready', colour: 'c27c0e' });
  assert.deepEqual(plain(updateLine({ commit: 'abcdef1234' }, { commit: '1234567890' }, seen)), { version: 'Version 1234567, you have abcdef1', status: 'Update ready', colour: 'c27c0e' });
  assert.deepEqual(plain(updateLine({}, {}, seen)), { version: 'A new version', status: 'Update ready', colour: 'c27c0e' });
  assert.deepEqual(plain(updateLine({ version: '1.0.0' }, null, seen)), { version: 'Version 1.0.0', status: 'Up to date', colour: '3f9b4c' });
  assert.deepEqual(plain(updateLine({}, null, { checked: false, checkError: 'offline' })), { version: 'Installed', status: 'Could not check', colour: 'c0392b' });
  assert.deepEqual(plain(updateLine({}, null, { checked: false, checkError: '' })), { version: 'Installed', status: '', colour: '999999' });
});

test('update checks run side by side, skip built-in extensions and keep every failure', async () => {
  const { collectUpdates } = extensionHelpers('settings', 'settingsWindow');
  const started = [];
  const finish = [];
  const check = (item) => {
    started.push(item.id);
    return new Promise((done, failed) => finish.push(() => (item.id === 'bad' ? failed(new Error('no')) : done(item.id === 'old' ? { version: '2' } : null))));
  };
  const running = collectUpdates([{ id: 'old' }, { id: 'core', builtIn: true }, { id: 'fine' }, { id: 'bad' }], check);
  await new Promise((done) => setImmediate(done));
  assert.deepEqual(started, ['old', 'fine', 'bad']);
  finish.reverse().forEach((run) => run());
  const { updates, failures } = await running;
  assert.deepEqual(plain(updates), { old: { version: '2' } });
  assert.deepEqual(plain(failures.map((error) => error.message)), ['no']);
});

test('update checks run at most a few at a time', async () => {
  const { CHECKS_AT_ONCE, collectUpdates } = extensionHelpers('settings', 'settingsWindow');
  const started = [];
  const finish = [];
  const check = (item) => (started.push(item.id), new Promise((done) => finish.push(() => done(item.id === 'e2' ? { version: '2' } : null))));
  const items = Array.from({ length: CHECKS_AT_ONCE + 2 }, (_, at) => ({ id: `e${at}` }));
  const running = collectUpdates(items, check);
  await settle();
  assert.equal(started.length, CHECKS_AT_ONCE);
  finish.shift()();
  await settle();
  assert.equal(started.length, CHECKS_AT_ONCE + 1);
  while (finish.length) {
    finish.shift()();
    await settle();
  }
  assert.deepEqual(started, items.map((item) => item.id));
  assert.deepEqual(plain((await running).updates), { e2: { version: '2' } });
});

const settle = () => new Promise((done) => setImmediate(done));
const START = Date.parse('2026-01-01T12:00:00Z');
const fakeClient = (name, { extensions = {}, packets = {} } = {}) => {
  let clock = START;
  const timers = [];
  const intervals = [];
  const elements = new Map();
  const element = (key) => {
    if (!elements.has(key))
      elements.set(key, {
        name: key, caption: '', text: '', visible: true, listeners: {}, items: [], cleared: 0,
        addEventListener(type, run) {
          this.listeners[type] = run;
        },
        destroyGridItems() {
          this.items = [];
          this.cleared++;
        },
        addGridItem(item) {
          this.items.push(item);
        },
        destroyListItems() {
          this.items = [];
          this.cleared++;
        },
        addListItem(item) {
          this.items.push(item);
        },
        populate() {},
      });
    return elements.get(key);
  };
  const desktop = { addChild: (child) => (child.parent = desktop), removeChild: (child) => (child.parent = null) };
  const view = { parent: null, findChildByName: element, activate() {}, dispose() {} };
  const part = () => ({ addEventListener() {} });
  const build = (xml) => (/<layout name="(openclient|packets)"/.test(xml) ? view : { findChildByName: part });
  const controls = (root) => {
    const find = (key) => root()?.findChildByName(key) ?? null;
    const set = (key, field, value) => {
      const found = find(key);
      if (found) found[field] = value;
    };
    const listen = (key, type, run) => find(key)?.addEventListener(type, run);
    return {
      find,
      show: (key, visible) => set(key, 'visible', visible),
      setText: (key, value) => set(key, 'caption', String(value ?? '')),
      fill: (key, value) => set(key, 'caption', String(value ?? '')),
      tint() {},
      check() {},
      valueOf: (key) => String(find(key)?.text ?? ''),
      onClick: (key, run) => listen(key, 'click', run),
      onChange: (key, run) => listen(key, 'change', run),
      on: (key, type, run) => listen(key, type, run),
    };
  };
  const stored = new Map();
  const ext = {
    ui: {
      xml: new Proxy({}, { get: () => () => '' }),
      controls,
      build,
      desktop: () => desktop,
      bitmap: () => Promise.resolve({}),
      tableView: () => ({ setObjects() {} }),
      Row: class {},
      markdownBlocks: () => [],
      menu() {},
      command() {},
      shortcut() {},
      toast() {},
    },
    storage: { get: (key, fallback) => (stored.has(key) ? stored.get(key) : fallback), set: (key, value) => stored.set(key, value) },
    state: (values) => {
      const watchers = [];
      return new Proxy({ ...values, watch: (run) => watchers.push(run) }, {
        set(target, key, value) {
          target[key] = value;
          for (const run of watchers) run(key, value);
          return true;
        },
      });
    },
    setTimeout: (run, ms) => {
      const timer = { run, at: clock + ms };
      timers.push(timer);
      return () => timers.includes(timer) && timers.splice(timers.indexOf(timer), 1);
    },
    packets: { intercept() {}, id: () => 1, name: () => 'Move', structure: () => null, send: () => true, inject: () => true, ...packets },
    game: { on() {} },
    guard: (run) => run,
    own() {},
    on() {},
    fail() {},
    images: {},
  };
  const oc = {
    extension: () => ext,
    class: (type) => ({ WindowMouseEvent: { DOWN: 'down', CLICK: 'click' }, BitmapData: { fromRgbaBytes: () => ({}) } })[type],
    release: { name: 'openclient.test', built: '2026-01-01' },
    sdk: { contexts: new Map() },
    extensions: { list: async () => [], store: async () => [], update: async () => null, readme: async () => '', storeAddress: () => 'https://store.example/index.json', defaultStore: () => 'https://store.example/index.json', ...extensions },
    Packet: { TYPES: {}, hex: () => '', parse: (text) => ({ direction: 'out', name: 'Move', parts: [], toExpression: () => text }) },
  };
  const canvas = () => ({ getContext: () => ({ fillRect() {}, fillText() {}, drawImage() {}, getImageData: (x, y, width, height) => ({ data: new Uint8ClampedArray(width * height * 4) }) }) });
  const context = {
    oc,
    console,
    navigator: { onLine: true, language: 'en' },
    location: { protocol: 'https:' },
    document: { createElement: canvas },
    Image: class {},
    Date: class extends Date {
      constructor(...given) {
        super(...(given.length ? given : [clock]));
      }
      static now() {
        return clock;
      }
    },
    setInterval: (run, every) => intervals.push({ run, every }),
    clearInterval() {},
  };
  vm.runInNewContext(readFileSync(join(here, 'extensions', name, `${name}.js`), 'utf8'), context);
  const tick = (ms) => {
    clock += ms;
    for (const timer of timers.filter((timer) => timer.at <= clock).sort((a, b) => a.at - b.at)) {
      timers.splice(timers.indexOf(timer), 1);
      timer.run();
    }
  };
  return { oc, element, view, tick, intervals };
};

test('the openclient window checks for updates on open, but not again within ten minutes of a good check', async () => {
  let checks = 0;
  let storeFails = true;
  const installed = [{ id: 'mine', name: 'Mine' }, { id: 'core', name: 'Core', builtIn: true }];
  const { oc, element, tick } = fakeClient('settings', {
    extensions: {
      list: async () => installed,
      store: async () => {
        if (storeFails) throw new Error('offline');
        return [];
      },
      update: async () => (checks++, null),
    },
  });
  const reopen = async () => {
    element('header_button_close').listeners.click?.();
    await oc.settings('updates');
    await settle();
  };
  await reopen();
  assert.equal(checks, 1);
  assert.match(element('upd_checked').caption, /^Could not check: offline/);
  await reopen();
  assert.equal(checks, 2);
  storeFails = false;
  await reopen();
  assert.equal(checks, 3);
  assert.match(element('upd_checked').caption, /^Checked /);
  await reopen();
  tick(10 * 60 * 1000 - 1);
  await reopen();
  assert.equal(checks, 3);
  tick(1);
  await reopen();
  assert.equal(checks, 4);
});

test('the store search waits until typing stops', async () => {
  const store = [{ id: 'a', name: 'Alpha', description: '' }, { id: 'b', name: 'Beta', description: '' }];
  const { oc, element, tick } = fakeClient('settings', { extensions: { store: async () => store } });
  await oc.settings('store');
  await settle();
  const footer = () => element('store_footer').caption.split(' extensions')[0];
  assert.equal(footer(), '2 of 2');
  const search = element('store_search');
  for (const text of ['a', 'al', 'alp']) {
    search.text = text;
    search.listeners.change();
    tick(100);
  }
  assert.equal(footer(), '2 of 2');
  tick(49);
  assert.equal(footer(), '2 of 2');
  tick(1);
  assert.equal(footer(), '1 of 2');
});

test('the store grid is built again only when a cell changes, and look-alike entries are told apart', async () => {
  const store = [{ id: 'x', name: 'Fork', description: 'one' }, { id: 'y', name: 'Fork', description: 'two' }];
  const { oc, element, tick } = fakeClient('settings', { extensions: { store: async () => store } });
  await oc.settings('store');
  await settle();
  const grid = element('store_grid');
  const search = element('store_search');
  const find = (text) => {
    search.text = text;
    search.listeners.change();
    tick(150);
  };
  const built = grid.cleared;
  find('');
  assert.equal(grid.cleared, built);
  find('one');
  assert.equal(grid.cleared, built + 1);
  find('two');
  assert.equal(grid.cleared, built + 2);
  assert.equal(grid.items.length, 1);
  grid.items[0].procedure({ type: 'down' });
  assert.equal(element('store_text').caption, 'two');
});

test('the repeater refuses a repeater that would go over the cap and says so', () => {
  const { oc, element, intervals } = fakeClient('packets');
  oc.packetLog.open();
  element('nav_repeat').listeners.click();
  const type = (key, text) => {
    element(key).text = text;
    element(key).listeners.WINDOW_EVENT_CHANGE();
  };
  type('repeat_text', '{out:Move}');
  type('repeat_every', '100');
  const start = () => element('repeat_start').listeners.click();
  start();
  start();
  assert.equal(intervals.length, 2);
  start();
  assert.equal(intervals.length, 2);
  assert.equal(element('repeat_status').caption, 'Too fast: at most 20 a second in total');
  element('repeat_stop_all').listeners.click();
  start();
  assert.equal(intervals.length, 3);
  assert.notEqual(element('repeat_status').caption, 'Too fast: at most 20 a second in total');
});

test('the built-in extensions load without the client and leave only their helpers behind', () => {
  for (const [name, global] of [['start', 'startPage'], ['packets', 'packetsWindow'], ['settings', 'settingsWindow']]) {
    const context = {};
    vm.runInNewContext(readFileSync(join(here, 'extensions', name, `${name}.js`), 'utf8'), context);
    assert.deepEqual(Object.keys(context), [global], name);
  }
});

test('a flag that needs a value refuses another flag in its place', (t) => {
  const dir = scratch(t);
  tree(dir);
  const r = run(dir, 'build', '--out', '--zip');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /--out needs a value/);
  assert.ok(!existsSync(join(dir, '--zip')));
});

test('a broken build.json fails with a message instead of a stack', (t) => {
  const dir = scratch(t);
  tree(dir);
  mkdirSync(join(dir, 'release'), { recursive: true });
  writeFileSync(join(dir, 'release', 'build.json'), '{ not json');
  const r = run(dir, 'build');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /build\.json is not valid JSON/);
});

test('a source tree without a release readme or icons still builds', (t) => {
  const dir = scratch(t);
  tree(dir);
  rmSync(join(dir, 'src', 'release-readme.md'));
  rmSync(join(dir, 'src', 'icon'), { recursive: true });
  const r = run(dir, 'build');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(readdirSync(releaseOf(dir)).sort(), ['bundles', 'client.json', 'extensions', 'index.html', 'launcher.js', 'sdk']);
});

test('private members become public under their class', () => {
  assert.equal(
    publicFields('var A = class B { #x = 1; static #y; get(o) { return #x in o ? this.#x + B.#y : 0; } };'),
    'var A = class B { B$x = 1; static B$y; get(o) { return "B$x" in o ? this.B$x + B.B$y : 0; } };',
  );
});

test('the message table takes its numbers from messageIds.json', () => {
  const code = mkdtempSync(join(tmpdir(), 'numbers-'));
  writeFileSync(join(code, 'order.txt'), 'table.js\n');
  writeFileSync(join(code, 'licenses.txt'), '');
  writeFileSync(join(code, 'messageIds.json'), JSON.stringify({ events: { Ping: 41 }, composers: {} }));
  writeFileSync(join(code, 'table.js'), 'globalThis.result = messageIds.events.Ping + 1;\n');
  const context = vm.createContext({});
  vm.runInContext(compile(code, { release: 'r', date: 'd' }), context);
  assert.equal(context.result, 42);
  writeFileSync(join(code, 'table.js'), 'globalThis.result = messageIds.events.Gone;\n');
  assert.throws(() => compile(code, { release: 'r', date: 'd' }), /no number for events\.Gone/);
  rmSync(code, { recursive: true });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readHab, writeHab } from '../tools/hab.mjs';
import { unpack } from '../tools/assets.mjs';
import { bundleName } from '../tools/names.mjs';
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

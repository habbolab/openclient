#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pack } from './tools/assets.mjs';
import { compile } from './tools/compile.mjs';
import { readHab, writeHab } from './tools/hab.mjs';
import { bundleName } from './tools/names.mjs';

const BRAND = 'openclient';
const GAMEDATA = 'https://habbolab.github.io/gamedata/{hotel}';
const STANDARD = ['start', 'settings', 'packets'];
const WITH_VALUE = ['--out', '--with', '--without', '--protocol', '--gamedata'];
const USAGE = `usage: node openclient.mjs <command>
  build                  compile src/ into release/${BRAND}.<day>.<n> and point release/current at it
    --packed             make every file a script, so the build also opens from disk
    --zip                put a zip of the build next to it; needs the zip command
    --readable           keep the code readable instead of minified
    --gamedata <address> read the gamedata from another copy; {hotel} becomes the hotel
    --protocol <name>    connect with protocols/<name>.json instead of the built-in protocol
    --with <a,b>         add extensions from extensions/ to the build
    --without <a,b>      leave built-in extensions out (${STANDARD.join(', ')})
    --out <folder>       write the build there instead; it is not counted
  patches                list the changes to the original client
  types                  write types/messages.d.ts: every message and its fields
  path                   print the folder of the newest build
  --version              print the name of the newest build`;

const root = fileURLToPath(new URL('.', import.meta.url));
const src = join(root, 'src');
const args = process.argv.slice(2);
const fail = (message) => {
  console.error(message);
  process.exit(1);
};
const option = (name) => {
  if (!args.includes(name)) return undefined;
  const value = args[args.indexOf(name) + 1];
  if (value === undefined || value.startsWith('--')) fail(`${name} needs a value\n${USAGE}`);
  return value;
};
const command = args.find((a, i) => !a.startsWith('--') && !WITH_VALUE.includes(args[i - 1]));
const counterFile = join(root, 'release', 'build.json');
const readCounter = () => {
  if (!existsSync(counterFile)) return {};
  try {
    return JSON.parse(readFileSync(counterFile, 'utf8'));
  } catch (error) {
    fail(`${counterFile} is not valid JSON: ${error.message}`);
  }
};
const counter = readCounter();
const newest = counter.name ?? `${BRAND}.0000.00.00.0`;

const today = () => {
  const now = new Date();
  return process.env.OC_BUILD_DAY ?? [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('.');
};
const commit = () => {
  const git = (...command) => spawnSync('git', ['-C', root, ...command], { encoding: 'utf8' });
  const head = git('rev-parse', '--short', 'HEAD');
  if (head.status !== 0 || !head.stdout.trim()) return '';
  return `${head.stdout.trim()}${git('status', '--porcelain').stdout.trim() ? '+' : ''}`;
};
const walk = (dir) => (existsSync(dir) ? readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)).map((x) => `${f}/${x}`) : [f])) : []);

if (args.includes('--version')) console.log(newest);
else if (command === 'path') console.log(join(root, 'release', newest));
else if (command === 'build') await build();
else if (command === 'patches') patches();
else if (command === 'types') await types();
else fail(USAGE);

async function build() {
  if (!existsSync(join(src, 'code'))) fail(`${src} missing: the client's source tree`);
  const counted = option('--out') === undefined;
  const day = today();
  const number = counted ? (counter.day === day ? counter.build ?? 0 : 0) + 1 : 'dev';
  const name = `${BRAND}.${day}.${number}`;
  const at = commit();
  const out = resolve(option('--out') ?? join(root, 'release', name));
  const readable = args.includes('--readable');
  const packedBuild = args.includes('--packed');
  const builtAt = new Date();
  const earlierBuild = () => existsSync(join(out, 'launcher.js')) && ['client.json', 'client.json.js'].some((file) => existsSync(join(out, file)));
  if (option('--out') !== undefined && existsSync(out) && (!statSync(out).isDirectory() || (readdirSync(out).length && !earlierBuild())))
    fail(`${out} is not empty and not an openclient build; pick an empty folder`);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const file of ['index.html', 'app.webmanifest']) if (existsSync(join(src, file))) cpSync(join(src, file), join(out, file));
  const include = join(src, 'include');
  const bundles = existsSync(include) ? readdirSync(include).filter((d) => statSync(join(include, d)).isDirectory()).sort() : [];
  const script = compile(join(src, 'code'), { release: name, date: builtAt.toISOString().slice(0, 10), builtAt: builtAt.toISOString(), commit: at, bundles, readable, packed: packedBuild });
  writeFileSync(join(out, 'launcher.js'), script);
  console.log(`launcher.js: ${script.length} bytes${readable ? ' (readable)' : ''}`);

  mkdirSync(join(out, 'bundles'), { recursive: true });
  const written = [];
  for (const from of ['assets', 'include']) {
    if (!existsSync(join(src, from))) continue;
    for (const bundle of readdirSync(join(src, from)).filter((d) => statSync(join(src, from, d)).isDirectory())) {
      const file = join(out, 'bundles', `${bundleName(bundle)}.hab`);
      const bytes = pack(join(src, from, bundle));
      if (existsSync(file) && !readFileSync(file).equals(bytes)) fail(`${from}/${bundle} and another bundle both become bundles/${bundleName(bundle)}.hab, with different contents`);
      writeFileSync(file, bytes);
      if (!written.includes(`${bundleName(bundle)}.hab`)) written.push(`${bundleName(bundle)}.hab`);
    }
  }
  const loaded = extensions(out);
  const sdk = readFileSync(join(src, 'sdk', 'order.txt'), 'utf8').split('\n').map((line) => line.trim()).filter(Boolean);
  mkdirSync(join(out, 'sdk'), { recursive: true });
  for (const file of sdk) cpSync(join(src, 'sdk', file), join(out, 'sdk', file));
  const skinFiles = { ubuntu: 'habbo_skin_ubuntu.png', blue: 'habbo_blue_skin.png' };
  const skinFolder = join(src, 'assets', 'window-manager-com');
  if (Object.values(skinFiles).every((file) => existsSync(join(skinFolder, file)))) {
    const skin = Object.fromEntries(Object.entries(skinFiles).map(([key, file]) => [key, `data:image/png;base64,${readFileSync(join(skinFolder, file)).toString('base64')}`]));
    writeFileSync(join(out, 'sdk', 'skin.js'), `oc.sdk.skin = ${JSON.stringify(skin)};\n`);
    if (!sdk.includes('core.js')) fail('src/sdk/order.txt lists no core.js to put skin.js after');
    sdk.splice(sdk.includes('html.js') ? sdk.indexOf('html.js') : sdk.indexOf('core.js') + 1, 0, 'skin.js');
  }
  emptyDevelopmentConfiguration(out);
  if (existsSync(join(src, 'release-readme.md'))) cpSync(join(src, 'release-readme.md'), join(out, 'README.md'));
  if (existsSync(join(src, 'icon'))) {
    mkdirSync(join(out, 'icons'), { recursive: true });
    for (const file of readdirSync(join(src, 'icon'))) cpSync(join(src, 'icon', file), join(out, 'icons', file));
  }

  if (existsSync(join(root, 'types'))) cpSync(join(root, 'types'), join(out, 'types'), { recursive: true });
  const protocols = join(src, 'protocols');
  if (existsSync(protocols)) cpSync(protocols, join(out, 'protocols'), { recursive: true });
  const habbo = habboRelease(src);
  const shipped = existsSync(protocols) ? readdirSync(protocols).filter((f) => /^\d+\.json$/.test(f)).map((f) => f.slice(0, -5)) : [];

  writeFileSync(join(out, 'client.json'), JSON.stringify({
    format: 1,
    ...(option('--protocol') ? { protocol: option('--protocol') } : {}),
    gamedata: option('--gamedata') ?? GAMEDATA,
    ...(habbo ? { habbo } : {}),
    ...(shipped.length ? { protocols: shipped.sort((a, b) => a - b) } : {}),
    ...(written.length ? { bundles: written.sort() } : {}),
    release: name, ...(at ? { commit: at } : {}), builtAt: builtAt.toISOString(), ...(readable ? { readable } : {}), sdk, extensions: loaded,
  }, null, 1) + '\n');
  if (counted) {
    writeFileSync(counterFile, JSON.stringify({ day, build: number, name }, null, 1) + '\n');
    const current = join(root, 'release', 'current');
    rmSync(current, { force: true });
    if (process.platform === 'win32') symlinkSync(out, current, 'junction');
    else symlinkSync(name, current, 'dir');
  }
  if (packedBuild) packed(out);
  console.log(`${name} ready: ${out}${readable ? ' (readable)' : ''}${packedBuild ? ' (packed)' : ''}`);

  if (args.includes('--zip')) {
    const zip = `${out}.zip`;
    rmSync(zip, { force: true });
    const r = spawnSync('zip', ['-qr', zip, basename(out)], { cwd: dirname(out), stdio: 'inherit' });
    if (r.error?.code === 'ENOENT') fail('--zip needs the zip command, and it is not installed');
    if (r.status !== 0) fail('zip failed');
    console.log(`zipped: ${zip}`);
  }
}

function patches() {
  const found = new Map();
  const unclosed = [];
  for (const file of walk(join(src, 'code')).filter((f) => f.endsWith('.js'))) {
    const open = [];
    for (const match of readFileSync(join(src, 'code', file), 'utf8').matchAll(/^\s*\/\/ (end )?patch ([\w.-]+)/gm)) {
      const [, end, id] = match;
      if (!end) {
        open.push(id);
        (found.get(id) ?? found.set(id, new Set()).get(id)).add(file);
      } else if (open.at(-1) === id) open.pop();
      else unclosed.push(`${file}: end patch ${id} without its start`);
    }
    for (const id of open) unclosed.push(`${file}: patch ${id} has no end`);
  }
  for (const [id, files] of [...found].sort()) console.log(`${id}\n  ${[...files].sort().join('\n  ')}`);
  console.log(`${found.size} patches`);
  if (unclosed.length) fail(unclosed.join('\n'));
}

async function types() {
  const { messageTypes } = await import('./tools/types.mjs');
  const result = messageTypes(join(src, 'code'));
  mkdirSync(join(root, 'types'), { recursive: true });
  writeFileSync(join(root, 'types', 'messages.d.ts'), result.text);
  console.log(`types/messages.d.ts: ${result.incoming} incoming and ${result.outgoing} outgoing messages`);
}

function extensions(out) {
  const listed = (flag) => (option(flag) ?? '').split(',').map((n) => n.trim()).filter(Boolean);
  const standard = STANDARD.filter((extension) => existsSync(join(root, 'extensions', extension, 'extension.json')));
  const wanted = [...new Set([...standard, ...listed('--with')])].filter((extension) => !listed('--without').includes(extension));
  mkdirSync(join(out, 'extensions'), { recursive: true });
  const loaded = {};
  for (const extension of wanted) {
    const from = join(root, 'extensions', extension);
    if (!existsSync(join(from, 'extension.json'))) fail(`${from} is not an extension: it has no extension.json`);
    cpSync(from, join(out, 'extensions', extension), { recursive: true, filter: (file) => basename(file) !== 'extension.json' });
    const { files = [], ...meta } = JSON.parse(readFileSync(join(from, 'extension.json'), 'utf8'));
    const readme = join(from, meta.readme ?? 'README.md');
    const png = (file) => (typeof file == 'string' && existsSync(join(from, file)) ? `data:image/png;base64,${readFileSync(join(from, file)).toString('base64')}` : null);
    const images = Object.fromEntries((Array.isArray(meta.images) ? meta.images : []).map((file) => [file, png(file)]).filter(([, data]) => data));
    const text = (file) => (typeof file == 'string' && existsSync(join(from, file)) && statSync(join(from, file)).isFile() ? readFileSync(join(from, file), 'utf8') : null);
    const layouts = Object.fromEntries((Array.isArray(meta.layouts) ? meta.layouts : []).map((file) => [file, text(file)]).filter(([, data]) => data !== null));
    loaded[extension] = {
      files,
      ...meta,
      ...(png(meta.icon) ? { icon: png(meta.icon) } : {}),
      ...(meta.images ? { images } : {}),
      ...(meta.layouts ? { layouts } : {}),
      ...(existsSync(readme) ? { readme: readFileSync(readme, 'utf8') } : {}),
    };
  }
  if (wanted.length) console.log(`extensions: ${wanted.join(', ')}`);
  return loaded;
}

function habboRelease(src) {
  const file = join(src, 'code', 'game', 'communication', 'messages', 'outgoing', 'handshake', 'ClientHelloMessageComposer.js');
  return existsSync(file) ? readFileSync(file, 'utf8').match(/"(\d+_[\w-]+)"/)?.[1] ?? null : null;
}

function packed(out) {
  const keep = (file) => ['index.html', 'launcher.js', 'README.md', 'app.webmanifest'].includes(file) || file.startsWith('icons/') || file.startsWith('extensions/') || file.startsWith('sdk/') || file.startsWith('types/');
  for (const file of walk(out).filter((f) => !keep(f))) {
    const data = file.endsWith('.json') ? JSON.stringify(JSON.parse(readFileSync(join(out, file), 'utf8')), null, 1) : JSON.stringify(readFileSync(join(out, file)).toString('base64'));
    writeFileSync(join(out, `${file}.js`), `__ocFile(${JSON.stringify(file)}, ${data});\n`);
    rmSync(join(out, file));
  }
  const page = join(out, 'index.html');
  writeFileSync(page, readFileSync(page, 'utf8').replace(/\s*<meta http-equiv="Content-Security-Policy"[^>]*>/, '').replace(/\s*<link rel="manifest"[^>]*>/, ''));
}

function emptyDevelopmentConfiguration(out) {
  const file = join(out, 'bundles', 'configuration-com.hab');
  if (!existsSync(file)) return;
  const bundle = readHab(readFileSync(file));
  const entry = bundle.entries.find((e) => e.name === 'development_configuration');
  if (!entry) return;
  entry.data = Buffer.alloc(0);
  writeFileSync(file, writeHab(bundle));
  console.log('bundles/configuration-com.hab: development_configuration emptied');
}


import { createRequire } from 'node:module';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const client = new URL('../', import.meta.url);
const REFERENCE = fileURLToPath(new URL('test/screens', client));
const args = process.argv.slice(2);
const update = args.includes('--update') && Boolean(args.splice(args.indexOf('--update'), 1));
const compare = args.includes('--compare') ? resolve(args.splice(args.indexOf('--compare'), 2)[1]) : null;
const root = resolve(args[0] ?? fileURLToPath(new URL('release/current', client)));
const out = update ? mkdtempSync(join(tmpdir(), 'openclient-screens-')) : resolve(args[1] ?? 'screens');
const STEADY = ['start', 'extensions', 'updates', 'settings', 'packets'];
const LIMIT = 0.015;
const CHANNEL_SLACK = 48;
const START_WAIT = 60000;
const GAME_WAIT = 90000;
const SETTLE = 4000;
const WINDOW_SETTLE = 2500;
const CLOCK = '2026-01-01T12:00:00Z';
const ZONE = 'UTC';
const LOCALE = 'en-US';
const RELEASE = { name: 'openclient.2026.01.01.1', built: '2026-01-01' };
const configOf = () => {
  for (const file of ['client.json', 'client.json.js']) {
    if (!existsSync(resolve(root, file))) continue;
    const text = readFileSync(resolve(root, file), 'utf8');
    try {
      return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    } catch {}
  }
  return {};
};
const MAJOR = String(configOf().habbo ?? '').split('_')[0];
const VERSIONS = { hotels: { com: MAJOR, sandbox: MAJOR }, protocols: [MAJOR] };
const STORE = { extensions: [] };
const FIXED = [['**/versions.json', VERSIONS], ['**/extensions/index.json', STORE]];
const { chromium } = createRequire(new URL('package.json', client))('playwright-core');
const page = pathToFileURL(resolve(root, 'index.html')).href;
const SESSION = { server: 'hhnl', ticket: 'none', websocketUrl: 'wss://localhost:9/websocket', websiteUrl: 'https://www.habbo.nl', gamedataUrl: 'https://habbolab.github.io/gamedata/nl' };
const WINDOWS = [
  ['extensions', 'oc.settings("extensions")', 'openclient_frame'],
  ['store', 'oc.settings("store")', 'openclient_frame'],
  ['updates', 'oc.settings("updates")', 'openclient_frame'],
  ['settings', 'oc.settings("settings")', 'openclient_frame'],
  ['packets', 'oc.packetLog.open()', 'packets_frame'],
];

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] });
const errors = [];
const open = async (session) => {
  const tab = await browser.newPage({ viewport: { width: 1280, height: 800 }, timezoneId: ZONE, locale: LOCALE });
  tab.on('pageerror', (error) => errors.push(error.message));
  await tab.clock.setFixedTime(CLOCK);
  for (const [address, json] of FIXED) await tab.route(address, (route) => route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } }));
  await tab.addInitScript((release) => {
    let held;
    Object.defineProperty(globalThis, 'oc', {
      configurable: true,
      get: () => held,
      set(value) {
        held = value;
        if (value?.release) Object.assign(value.release, release);
      },
    });
  }, RELEASE);
  if (session)
    await tab.addInitScript((value) => {
      globalThis.__GAME_SESSION__ = value;
      const quiet = setInterval(() => {
        if (!globalThis.oc?.extension) return;
        clearInterval(quiet);
        const ext = oc.extension('screens');
        for (const method of ['alert', 'simpleAlert', 'notify']) ext.wrap('HabboWindowManagerComponent', method, () => null);
      }, 5);
    }, session);
  await tab.goto(page);
  return tab;
};

try {
  const start = await open(null);
  await start.waitForFunction(() => document.querySelector('#oc-ready')?.textContent === 'Ready to play', null, { timeout: START_WAIT }).catch(() => errors.push('the start page never got ready'));
  await start.screenshot({ path: `${out}/start.png` });
  await start.close();

  const game = await open(SESSION);
  await game.waitForFunction(() => globalThis.oc?.ui?.windowManager, null, { timeout: GAME_WAIT });
  await game.waitForTimeout(SETTLE);
  for (const [name, code, frame] of WINDOWS) {
    const box = await game.evaluate(async ([code, frame, settle]) => {
      new Function(code)();
      await new Promise((done) => setTimeout(done, settle));
      const desktop = oc.ui.windowManager.getDesktop(1);
      for (let at = desktop.numChildren - 1; at >= 0; at--) {
        const child = desktop.getChildAt(at);
        if (child.name === frame || child.findChildByName?.(frame)) {
          const target = child.name === frame ? child : child.findChildByName(frame);
          return { x: target.x, y: target.y, width: target.width, height: target.height };
        }
      }
      return null;
    }, [code, frame, WINDOW_SETTLE]);
    if (!box) errors.push(`${name}: no window`);
    else await game.screenshot({ path: `${out}/${name}.png`, clip: box });
  }
  if (compare) {
    const tab = await browser.newPage();
    for (const name of STEADY) {
      const before = `${compare}/${name}.png`;
      if (!existsSync(before)) {
        errors.push(`${name}: no picture to compare with in ${compare}`);
        continue;
      }
      const url = (file) => `data:image/png;base64,${readFileSync(file).toString('base64')}`;
      const changed = await tab.evaluate(async ([a, b, slack]) => {
        const load = async (source) => {
          const image = new Image();
          image.src = source;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const paint = canvas.getContext('2d');
          paint.drawImage(image, 0, 0);
          return paint.getImageData(0, 0, image.width, image.height);
        };
        const [one, two] = [await load(a), await load(b)];
        if (one.width !== two.width || one.height !== two.height) return 1;
        let count = 0;
        const off = (at) => Math.abs(one.data[at] - two.data[at]) + Math.abs(one.data[at + 1] - two.data[at + 1]) + Math.abs(one.data[at + 2] - two.data[at + 2]);
        for (let at = 0; at < one.data.length; at += 4) if (off(at) > slack) count++;
        return count / (one.width * one.height);
      }, [url(before), url(`${out}/${name}.png`), CHANNEL_SLACK]);
      console.log(`${name}: ${(changed * 100).toFixed(2)}% changed`);
      if (changed > LIMIT) errors.push(`${name} looks different from ${before}`);
    }
  }
  if (update && !errors.length) {
    mkdirSync(REFERENCE, { recursive: true });
    for (const file of readdirSync(REFERENCE).filter((file) => file.endsWith('.png') && !STEADY.includes(file.slice(0, -4)))) rmSync(join(REFERENCE, file));
    for (const name of STEADY) copyFileSync(join(out, `${name}.png`), join(REFERENCE, `${name}.png`));
  }
} catch (error) {
  errors.push(String(error?.message ?? error));
} finally {
  await browser.close();
  if (update) rmSync(out, { recursive: true, force: true });
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`${update ? STEADY.length : WINDOWS.length + 1} pictures in ${update ? REFERENCE : out}`);

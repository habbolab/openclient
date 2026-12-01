import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const client = new URL('../', import.meta.url);
const args = process.argv.slice(2);
const compare = args.includes('--compare') ? resolve(args.splice(args.indexOf('--compare'), 2)[1]) : null;
const root = resolve(args[0] ?? new URL('release/current', client).pathname);
const out = resolve(args[1] ?? 'screens');
const STEADY = ['start', 'extensions', 'updates', 'settings', 'packets'];
const LIMIT = 0.015;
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
  const tab = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  tab.on('pageerror', (error) => errors.push(error.message));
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

const start = await open(null);
await start.waitForFunction(() => document.querySelector('#oc-ready')?.textContent === 'Ready to play', null, { timeout: 60000 }).catch(() => errors.push('the start page never got ready'));
await start.screenshot({ path: `${out}/start.png` });
await start.close();

const game = await open(SESSION);
await game.waitForFunction(() => globalThis.oc?.ui?.windowManager, null, { timeout: 90000 });
await game.waitForTimeout(4000);
for (const [name, code, frame] of WINDOWS) {
  const box = await game.evaluate(async ([code, frame]) => {
    new Function(code)();
    await new Promise((done) => setTimeout(done, 2500));
    const desktop = oc.ui.windowManager.getDesktop(1);
    for (let at = desktop.numChildren - 1; at >= 0; at--) {
      const child = desktop.getChildAt(at);
      if (child.name === frame || child.findChildByName?.(frame)) {
        const target = child.name === frame ? child : child.findChildByName(frame);
        return { x: target.x, y: target.y, width: target.width, height: target.height };
      }
    }
    return null;
  }, [code, frame]);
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
    const changed = await tab.evaluate(async ([a, b]) => {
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
      for (let at = 0; at < one.data.length; at += 4) if (Math.abs(one.data[at] - two.data[at]) + Math.abs(one.data[at + 1] - two.data[at + 1]) + Math.abs(one.data[at + 2] - two.data[at + 2]) > 48) count++;
      return count / (one.width * one.height);
    }, [url(before), url(`${out}/${name}.png`)]);
    console.log(`${name}: ${(changed * 100).toFixed(2)}% changed`);
    if (changed > LIMIT) errors.push(`${name} looks different from ${before}`);
  }
}
await browser.close();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`${WINDOWS.length + 1} pictures in ${out}`);

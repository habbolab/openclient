import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const load = () => {
  const classes = { HabboWindowManagerComponent: class {}, ChatInputWidgetHandler: class {}, SettingsExtension: class {}, WindowMouseEvent: class {}, WindowEvent: class {} };
  const context = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    WebSocket: class {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    oc: {
      class: (name) => classes[name] ?? null,
      wrap: (type, method, replacement) => {
        const target = (typeof type == 'string' ? classes[type] : type)?.prototype;
        if (!target) return;
        const original = target[method] ?? (() => {});
        target[method] = function (...args) {
          return replacement.call(this, (...a) => original.apply(this, a), ...args);
        };
      },
    },
  };
  context.globalThis = context;
  vm.createContext(context);
  for (const file of ['core.js', 'ui.js']) vm.runInContext(readFileSync(new URL(`../src/sdk/${file}`, import.meta.url), 'utf8'), context);
  return context.oc;
};

const nodes = (xml, tag) => [...xml.matchAll(new RegExp(`<${tag} ([^>]*?)/?>`, 'g'))].map(([, attributes]) => Object.fromEntries([...attributes.matchAll(/(\w+)="([^"]*)"/g)].map(([, key, value]) => [key, /^-?\d+$/.test(value) ? Number(value) : value])));

test('a row puts buttons at their own width on the right and lines every control up', () => {
  const ui = load().extension('layout').ui;
  const state = { name: '' };
  const row = ui.row(ui.input(null, { get: () => state.name, set: (value) => (state.name = value) }), ui.button('Save', () => {}));
  const xml = row.xml(0, 0, 300);
  const [field] = nodes(xml, 'border');
  const [save] = nodes(xml, 'button');
  assert.equal(save.width, 90);
  assert.equal(save.x + save.width, 300);
  assert.equal(field.x, 0);
  assert.equal(field.width, 300 - 90 - 8);
  assert.equal(save.height, 28);
  assert.equal(field.height, 26);
  assert.equal(field.y, 1);
});

test('a row of only buttons sits on the right, and a lone button in a column too', () => {
  const ui = load().extension('buttons').ui;
  const [copy, clear] = nodes(ui.row(ui.button('Copy'), ui.button('Clear', null, { red: true })).xml(0, 0, 400), 'button');
  assert.equal(clear.x + clear.width, 400);
  assert.equal(copy.x + copy.width + 8, clear.x);
  assert.equal(copy.height, clear.height);
  const [alone] = nodes(ui.column(ui.button('Treat all')).xml(10, 0, 300), 'button');
  assert.equal(alone.x + alone.width, 310);
});

test('markdown becomes headings, paragraphs, list items and code', () => {
  const ui = load().extension('markdown').ui;
  const blocks = JSON.parse(JSON.stringify(ui.markdownBlocks('# Title\n\nSome **bold** text\nthat wraps.\n\n- one\n- `two`\n  wraps on\n\n```\ncode here\n```')));
  assert.deepEqual(blocks, [
    { kind: 'h1', text: 'Title' },
    { kind: 'p', text: 'Some bold text that wraps.' },
    { kind: 'li', text: 'one' },
    { kind: 'li', text: 'two wraps on' },
    { kind: 'code', text: 'code here' },
  ]);
});

test('controls find elements by name in a window built by hand', () => {
  const ui = load().extension('controls').ui;
  const elements = { title: { caption: '' }, hint: { visible: true }, field: { caption: '', text: 'typed' }, field_hint: { visible: true }, box: { isSelected: false, select() { this.isSelected = true; }, unselect() { this.isSelected = false; } } };
  const view = { findChildByName: (name) => elements[name] ?? null };
  const { setText, show, fill, valueOf, check, find } = ui.controls(() => view);
  setText('title', 42);
  show('hint', false);
  fill('field', 'hello');
  check('box', true);
  assert.equal(elements.title.caption, '42');
  assert.equal(elements.hint.visible, false);
  assert.equal(elements.field.caption, 'hello');
  assert.equal(elements.field_hint.visible, false);
  assert.equal(valueOf('field'), 'typed');
  assert.equal(elements.box.isSelected, true);
  assert.equal(find('missing'), null);
});

test('a timer that has run no longer waits to be cleaned up', async () => {
  const ext = load().extension('timers');
  const before = ext._disposers.length;
  let ran = 0;
  ext.setTimeout(() => ran++, 1);
  assert.equal(ext._disposers.length, before + 1);
  await new Promise((done) => setTimeout(done, 20));
  assert.equal(ran, 1);
  assert.equal(ext._disposers.length, before);
});

test('captions survive the window parser, which unescapes them', () => {
  const { node } = load().extension('captions').ui.xml;
  for (const caption of ['Über café', 'emoji 😀', '50% & <b>"x"</b>']) {
    const encoded = /caption="([^"]*)"/.exec(node('text', { caption }))[1];
    assert.equal(unescape(encoded), caption);
  }
});

test('a code block closes on an indented fence', () => {
  const ui = load().extension('fences').ui;
  const blocks = JSON.parse(JSON.stringify(ui.markdownBlocks('- step\n\n   ```\n   run it\n   ```\n\nAfter.')));
  assert.deepEqual(blocks.map((block) => block.kind), ['li', 'code', 'p']);
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const EVENTS = { WINDOW_EVENT_CHANGE: 'WE_CHANGE', WINDOW_EVENT_SELECTED: 'WE_SELECTED', WINDOW_EVENT_UNSELECTED: 'WE_UNSELECTED', WINDOW_EVENT_RELOCATED: 'WE_RELOCATED' };

const element = (tag, attributes = {}) => {
  const listeners = new Map();
  const self = {
    tag,
    ...attributes,
    visible: attributes.visible !== 'false',
    enabled: true,
    children: [],
    parent: null,
    text: attributes.caption ?? '',
    findChildByName(name) {
      for (const child of self.children) {
        if (child.name === name) return child;
        const found = child.findChildByName(name);
        if (found) return found;
      }
      return null;
    },
    addEventListener: (type, run) => listeners.set(type, [...(listeners.get(type) ?? []), run]),
    removeEventListener: (type, run) => listeners.set(type, (listeners.get(type) ?? []).filter((item) => item !== run)),
    fire: (type) => (listeners.get(type) ?? []).forEach((run) => run({ type })),
    addChild(child) {
      child.parent = self;
      self.children.push(child);
    },
    removeChild(child) {
      self.children = self.children.filter((item) => item !== child);
      child.parent = null;
    },
    enable() {
      self.enabled = true;
    },
    disable() {
      self.enabled = false;
    },
    isEnabled: () => self.enabled,
    dispose() {
      self.disposed = true;
    },
  };
  if (tag === 'checkbox') {
    self.isSelected = false;
    self.select = () => {
      self.isSelected = true;
      self.fire(EVENTS.WINDOW_EVENT_SELECTED);
    };
    self.unselect = () => {
      self.isSelected = false;
      self.fire(EVENTS.WINDOW_EVENT_UNSELECTED);
    };
  }
  return self;
};

const parse = (xml) => {
  const root = element('root');
  const stack = [root];
  for (const [, close, tag, attributes, empty] of xml.matchAll(/<(\/?)([\w:-]+)([^>]*?)(\/?)>/g)) {
    if (['layout', 'window', 'children', 'variables', 'var', '?xml'].includes(tag)) continue;
    if (close) {
      stack.pop();
      continue;
    }
    const made = element(tag, Object.fromEntries([...attributes.matchAll(/(\w+)="([^"]*)"/g)].map(([, key, value]) => [key, /^-?\d+$/.test(value) ? Number(value) : key === 'caption' ? unescape(value) : value])));
    stack.at(-1).addChild(made);
    if (!empty) stack.push(made);
  }
  const [first] = root.children;
  first.parent = null;
  return first;
};

const load = ({ manager = false } = {}) => {
  const built = [];
  const tables = [];
  class TableView {
    constructor(manager, container) {
      this.container = container;
      this.sets = 0;
      this.rows = [];
      this.selectedRow = null;
      tables.push(this);
    }
    initialize(columns, title, selectable) {
      this.columns = columns;
      this.selectable = selectable;
    }
    setObjects(rows) {
      this.sets++;
      this.rows = rows;
      if (this.selectedRow && !rows.some((row) => row.identifier === this.selectedRow.identifier)) {
        this.selectedRow = null;
        this.onRowSelectedCallback?.(null);
      }
    }
    get selected() {
      return this.selectedRow;
    }
    trySelect(row) {
      const found = row ? this.rows.find((item) => item.identifier === row.identifier) ?? null : null;
      if (found === this.selectedRow) return;
      this.selectedRow = found;
      this.onRowSelectedCallback?.(found);
    }
  }
  const desktop = element('desktop', { width: 1000, height: 700 });
  const classes = {
    HabboWindowManagerComponent: class {
      buildFromXML(xml) {
        const made = parse(xml.source);
        built.push({ xml: xml.source, made });
        return made;
      }
      getDesktop() {
        return desktop;
      }
    },
    ChatInputWidgetHandler: class {},
    SettingsExtension: class {},
    WindowMouseEvent: class {
      static CLICK = 'WME_CLICK';
    },
    WindowEvent: class {
      static WINDOW_EVENT_CHANGE = EVENTS.WINDOW_EVENT_CHANGE;
      static WINDOW_EVENT_SELECTED = EVENTS.WINDOW_EVENT_SELECTED;
      static WINDOW_EVENT_UNSELECTED = EVENTS.WINDOW_EVENT_UNSELECTED;
      static WINDOW_EVENT_RELOCATED = EVENTS.WINDOW_EVENT_RELOCATED;
    },
    XML: class {
      constructor(source) {
        this.source = source;
      }
    },
    TableView,
    TableColumn: class {
      constructor(id, caption, width, align) {
        Object.assign(this, { id, caption, width, align });
      }
    },
  };
  const saved = new Map();
  const context = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    queueMicrotask,
    WebSocket: class {},
    DOMParser: class {
      parseFromString(text) {
        return { documentElement: text, getElementsByTagName: () => [] };
      }
    },
    localStorage: { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, String(value)), removeItem: (key) => saved.delete(key) },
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
      Packet: { hex: (bytes, gap) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(gap) },
    },
  };
  context.globalThis = context;
  vm.createContext(context);
  for (const file of ['core.js', 'ui.js']) vm.runInContext(readFileSync(new URL(`../src/sdk/${file}`, import.meta.url), 'utf8'), context);
  const start = () => new classes.HabboWindowManagerComponent().initComponent();
  if (manager) start();
  const oc = context.oc;
  oc.test = { built, tables, desktop, start, classes, chat: (text) => new classes.ChatInputWidgetHandler().processChatMessage({ text }) };
  return oc;
};

const settle = () => new Promise((done) => setTimeout(done, 0));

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

test('a button takes a kind, and field puts a label left of its content', () => {
  const ui = load().extension('kinds').ui;
  const [red] = nodes(ui.button('Stop', null, { kind: 'red' }).xml(0, 0, 100), 'button');
  const [green] = nodes(ui.button('Go', null, { kind: 'green' }).xml(0, 0, 100), 'button');
  const [plain] = nodes(ui.button('Go').xml(0, 0, 100), 'button');
  assert.equal(red.color, '0x0e33934');
  assert.equal(green.color, '0x03f9b4c');
  assert.equal(plain.color, undefined);
  const xml = ui.field('Name', ui.input(null, ['', ''])).xml(10, 0, 300);
  const [label] = nodes(xml, 'text');
  const [border] = nodes(xml, 'border');
  assert.equal(label.x, 10);
  assert.equal(label.width, 110);
  assert.equal(border.x, 10 + 110 + 8);
  assert.equal(border.width, 300 - 110 - 8);
});

test('hidden and disabled work on every control', async () => {
  const oc = load({ manager: true });
  const ext = oc.extension('states');
  const state = ext.state({ name: 'a', off: true, gone: false });
  const view = ext.ui.window({ title: 'States', watch: state }, (ui) => [ui.input('Name', state.ref('name'), { disabled: () => state.off }), ui.text('Note', { hidden: () => state.gone })]);
  view.open();
  await settle();
  const boxes = oc.test.desktop.children[0].findChildByName.bind(oc.test.desktop.children[0]);
  const all = oc.test.built.at(-1).xml;
  const [inputBox, textBox] = [...all.matchAll(/name="(oc\d+_(input|text)_box)"/g)].map(([, name]) => boxes(name));
  assert.ok(inputBox && textBox);
  const field = inputBox.findChildByName(inputBox.children.find((child) => child.tag === 'border').children[0].name);
  assert.equal(field.enabled, false);
  assert.equal(textBox.visible, true);
  state.off = false;
  state.gone = true;
  await settle();
  assert.equal(field.enabled, true);
  assert.equal(textBox.visible, false);
});

test('a table redraws when a shown cell changes and keeps still otherwise', async () => {
  const oc = load({ manager: true });
  const ext = oc.extension('tables');
  const rows = [{ id: 1, name: 'a', count: 1 }, { id: 2, name: 'b', count: 2 }];
  const state = ext.state({ pick: null });
  const view = ext.ui.window('Table', (ui) => [ui.table({ rows: () => rows, columns: [{ label: 'Name', value: 'name' }, { label: 'Twice', value: (row) => row.count * 2, width: 60 }], selected: state.ref('pick') })]);
  view.open();
  await settle();
  const [table] = oc.test.tables;
  assert.equal(table.sets, 1);
  assert.deepEqual(table.columns.map((column) => column.caption), ['Name', 'Twice']);
  assert.equal(table.rows[1].getTableCell ? table.rows[1]._cells(table.columns[1].id) : null, '4');
  view.refresh();
  await settle();
  assert.equal(table.sets, 1);
  rows[1].count = 5;
  view.refresh();
  await settle();
  assert.equal(table.sets, 2);
  assert.equal(table.rows[1]._cells(table.columns[1].id), '10');
  table.trySelect(table.rows[1]);
  assert.equal(state.pick, rows[1]);
  state.pick = rows[0];
  await settle();
  assert.equal(table.selected.identifier, '0');
});

test('a table follows a list and its version', async () => {
  const oc = load({ manager: true });
  const ext = oc.extension('lists');
  const list = ext.list('items');
  const view = ext.ui.window('List', (ui) => [ui.table({ rows: list, columns: ['name'], key: (row) => row.name })]);
  view.open();
  await settle();
  const [table] = oc.test.tables;
  list.push({ name: 'x' });
  await settle();
  assert.equal(table.rows.length, 1);
  assert.equal(table.rows[0].identifier, 'x');
});

test('hex rows are only built again when the bytes change', () => {
  const ui = load().extension('hex').ui;
  const bytes = new Uint8Array([1, 2, 3]);
  const table = ui.hex(() => bytes);
  const first = table.rows();
  assert.equal(table.rows(), first);
  bytes[0] = 9;
  assert.notEqual(table.rows(), first);
});

test('nested tabs draw their own strip', () => {
  const ui = load().extension('tabs').ui;
  const tabs = ui.tabs({ One: ui.text('a'), Two: ui.text('b') });
  const xml = ui.column(ui.text('top'), tabs).xml(0, 0, 300);
  const [strip] = nodes(xml, 'tab_context');
  assert.equal(strip.name, `${tabs.name}_context`);
  assert.equal(nodes(xml, 'tab_button').length, 2);
});

test('a window opens from its command, saves where it was and lets go of watchers on dispose', async () => {
  const oc = load({ manager: true });
  const ext = oc.extension('windows');
  const state = ext.state({ name: '' });
  const { ui } = ext;
  const before = ext._disposers.length;
  const view = ui.window({ title: 'Main', command: [':main', ':m'] }, (ui) => [ui.input('Name', state.ref('name'))]);
  oc.test.chat(':m');
  await settle();
  assert.equal(view.isOpen, true);
  view.window.x = 123;
  view.window.y = 45;
  view.close();
  assert.equal(JSON.stringify(ext.storage.get('ui.window.Main')), '[123,45]');
  view.dispose();
  assert.equal(ext._disposers.length, before);
  assert.equal(oc.test.chat(':m'), undefined);
  const again = ext.ui.window({ title: 'Main' }, (ui) => [ui.text('x')]);
  again.open();
  assert.equal(again.window.x, 123);
});

test('a chat command comes back when the extension that took it stops', () => {
  const oc = load();
  const one = oc.extension('one');
  const two = oc.extension('two');
  const heard = [];
  one.ui.command(':go', () => heard.push('one'));
  two.ui.command(':go', () => heard.push('two'));
  oc.test.chat(':go');
  two.dispose();
  oc.test.chat(':go');
  assert.deepEqual(heard, ['two', 'one']);
});

test('a layout opens from XML, binds a ref and closes from its close button', async () => {
  const oc = load({ manager: true });
  const ext = oc.extension('layouts');
  const state = ext.state({ name: 'bob', on: true });
  const win = ext.ui.layout('<?xml version="1.0"?><frame name="main" caption="x"><children><text name="title" caption="Hi"/><input name="who"/><checkbox name="flag"/><button name="go" caption="Go"/><button name="header_button_close"/></children></frame>', { title: 'Mine', x: 30, y: 40 });
  let clicks = 0;
  win.click('go', () => clicks++);
  win.bind('who', state.ref('name')).bind('flag', state.ref('on'));
  assert.equal(win.element, null);
  win.open();
  assert.equal(win.isOpen, true);
  assert.match(oc.test.built.at(-1).xml, /^<layout name="[^"]+"><window><frame/);
  assert.equal(win.element.caption, 'Mine');
  assert.equal([win.element.x, win.element.y].join(), '30,40');
  assert.equal(win.text('title'), 'Hi');
  win.text('title', 'Bye');
  assert.equal(win.find('title').caption, 'Bye');
  assert.equal(win.find('who').caption, 'bob');
  assert.equal(win.checked('flag'), true);
  win.find('who').text = 'ann';
  win.find('who').fire('WE_CHANGE');
  assert.equal(state.name, 'ann');
  const who = win.find('who');
  Object.defineProperty(who, 'caption', { get: () => who.text, set: (next) => (who.text = next), configurable: true });
  win.value('who', 'cy');
  assert.equal(state.name, 'cy');
  assert.throws(() => ext.ui.layout('windows/missing.xml'), /no layout windows\/missing\.xml/);
  state.on = false;
  assert.equal(win.checked('flag'), false);
  win.find('go').fire('WME_CLICK');
  assert.equal(clicks, 1);
  win.find('header_button_close').fire('WME_CLICK');
  assert.equal(win.isOpen, false);
  win.on('go', 'click', () => {
    throw new Error('boom');
  });
  win.open();
  win.find('go').fire('WME_CLICK');
  assert.equal(ext.errors.at(-1).message, 'boom');
  ext.dispose();
  assert.equal(win.isOpen, false);
});

test('a layout opened before the game waits for the window manager', async () => {
  const oc = load();
  const win = oc.extension('early').ui.layout('<text name="t" caption="x"/>');
  win.open();
  assert.equal(win.isOpen, false);
  oc.test.start();
  await new Promise((done) => setTimeout(done, 300));
  assert.equal(win.isOpen, true);
  assert.equal(win.text('t'), 'x');
  assert.match(oc.test.built.at(-1).xml, /^<layout name="[^"]+"><window><text/);
  win.dispose();
});

test('toasts stack and go away with their extension', () => {
  const oc = load({ manager: true });
  const ext = oc.extension('toasts');
  ext.ui.toast('one');
  ext.ui.toast('two');
  const [first, second] = oc.test.desktop.children;
  assert.ok(second.y > first.y);
  ext.dispose();
  assert.equal(oc.test.desktop.children.length, 0);
  assert.equal(first.disposed && second.disposed, true);
});

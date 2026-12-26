# Writing extensions

An extension is a folder with an `extension.json` and one or more scripts. The scripts run inside the client, before
the game starts, with a global `oc`.

```json
{
 "name": "Auto greet",
 "description": "Says hello to everyone who walks into the room.",
 "author": "you",
 "version": "1.0.0",
 "client": ">=2026.12.19",
 "icon": "icon.png",
 "color": "#3f9b4c",
 "homepage": "https://github.com/you/auto-greet",
 "uses": ["game", "send"],
 "settings": [
  { "key": "on", "label": "On", "default": false },
  { "key": "greeting", "label": "Greeting", "default": "Hi {name}!" }
 ],
 "files": ["auto-greet.js"]
}
```

```js
const ext = oc.extension();

ext.game.on("userJoin", ({ user }) => {
  if (ext.settings.on) ext.game.whisper(user.name, ext.settings.greeting.replace("{name}", user.name));
});
```

`icon` is a PNG in the folder, up to 256 KB, shown as its logo. The client trims its transparent edges and fits the
rest into 64 by 64 on the extension's page and about 48 by 48 in the lists, scaling down but never up. `color` is the
accent of the letter tile shown when there is no icon. `homepage` is an https link players can follow. `id` names the
extension; without it the name is used. Either is put in lower case, with anything but letters, digits, `.`, `_` and
`-` turned into `-`. `README.md` in the folder (or the file `readme` names) is shown on the
extension's page in the openclient window; headings, paragraphs, lists and code blocks are kept. `screenshots` lists
up to three PNGs in the folder, shown above the readme. `images` lists more PNGs the extension draws itself; they
are read once at install and kept as data URLs in `ext.images`, by file name, so they also work when the client is
opened from disk. `layouts` lists window layout XML files in the folder, up to 32 of up to 256 KB each; they are read
the same way and kept as text in `ext.layouts`, by file name (`"windows/main.xml"`), for `ext.ui.layout`.

Every file name in `files`, `icon`, `readme`, `images`, `screenshots` and `layouts` is a path inside the folder:
letters, digits, `_`, `.` and `-` in parts joined by `/`, with no leading `/` and no `..`. Any other name is
skipped, and a script with one is not installed.

`client` is the oldest openclient build the extension works with, as `">=YYYY.MM.DD"`, the day in the build's name
(`oc.release.name`, like `openclient.2026.12.19.3`). An older client does not install or update it and says it
"needs openclient 2026.12.19 or newer"; the store shows that instead of Install, and an installed one does not start.

`uses` tells players what the extension does (`packets`, `send`, `game`, `storage`, and `client` when it wraps or
changes the client's own code); the store shows it. `settings`
gives the extension a settings window in the openclient window, and `ext.settings` holds the values, saved in the
browser. Each field has a `key`, a `label` (the key when left out) and a `default`.

| | |
|---|---|
| `"type": "toggle"`, or a default of `true` or `false` | a checkbox |
| `"type": "select"` with `"options"` | a dropdown; `options` lists values, or `[value, label]` pairs |
| `"type": "number"`, or a number as default | a number field, with `min`, `max` and `step` |
| anything else | a text field |

## Developing

Serve the folder on localhost (`npx serve`, `python3 -m http.server`, anything) and add
`http://localhost:<port>/` under Add from a link in the openclient window. An extension from localhost reloads by
itself a second after you save a file, without logging in again.

To share an extension without hosting it, zip its folder: From a file in the same place takes the zip, the
extension's files picked together, or a single script.

`types/oc.d.ts` describes the whole API and `types/messages.d.ts` every message of the client with its fields, so an
editor completes `ext.packets.intercept("in", "Chat", (m) => m.values.text)`. Add a `jsconfig.json` with
`{ "include": ["*.js", "<path to openclient>/types/oc.d.ts"] }` to your folder.

## The extension

`oc.extension()` returns the extension the script belongs to. Call it while the script first runs and keep the result:
later, in a callback, it cannot tell which script asks and returns openclient's own. `oc.extension(id)` returns the
extension with that id. Everything it registers through it belongs to it: when a player turns it off or removes
it, openclient takes all of it back (intercepts, wraps, windows, commands, menu entries, shortcuts, timers,
listeners) and it stops at once, without a reload. When a callback throws, the error is
kept on the extension and shown in the openclient window; the game goes on.

| | |
|---|---|
| `ext.packets` | packets: below |
| `ext.game` | the room, the users, the furni and yourself: below |
| `ext.ui` | windows and controls: below |
| `ext.id`, `ext.info`, `ext.active` | its id, what `extension.json` says, and whether it still runs |
| `ext.images` | the PNGs listed under `images` in `extension.json`, as data URLs by file name |
| `ext.layouts` | the XML files listed under `layouts` in `extension.json`, as text by file name |
| `ext.state(initial, { persist, keys })` | an object that tells windows when it changes; `persist: true` keeps it in the browser, a string keeps it under that name; `keys` lists the keys that are kept, the rest start from `initial` every time |
| `ext.list(name, { persist, max })` | a list that tells windows when it changes: below |
| `ext.settings` | the values of the `settings` in `extension.json` |
| `ext.storage` | `get(key, fallback)`, `set(key, value)`, `remove(key)`, `all()`, `clear()`, kept per extension |
| `ext.wrap(class, method, function (next, ...args) { … })` | replace a method of any client class; `this` is the object, `next(...args)` runs the method |
| `ext.mapIds(map)`, `ext.tap.incoming(fn)`, `ext.tap.outgoing(fn)`, `ext.assets.override(bundle, change)` | `oc.mapIds`, `oc.tap` and `oc.assets` (below), taken back when the extension stops |
| `ext.on(type, fn)` | `connect` (`{ address }`) and `disconnect` (`{ address, code, reason }`) for the game's connection, `login`, `extension-started`, `extension-stopped`, `extension-error` (each with `id`), and the game events as `game:chat` and so on |
| `ext.listen(target, type, fn)` | a DOM listener |
| `ext.setTimeout(fn, ms)`, `ext.setInterval(fn, ms)` | timers |
| `ext.own(fn)` | run `fn` when the extension stops |
| `ext.guard(fn, what)` | `fn` wrapped so an error is kept on the extension instead of thrown, and it does nothing once the extension stops |
| `ext.fail(error, what)` | keep an error on the extension, as a callback that throws does |
| `ext.dispose()` | stop the extension and take everything back |
| `ext.log(...)`, `ext.errors` | logging, and the last 25 errors |

`wrap`, `on`, `listen`, `setTimeout`, `setInterval`, `own`, `mapIds`, `tap.*` and `assets.override` return a function
that undoes it early; the one from `own` runs `fn` at once. A kept state or list is written to the browser a quarter of
a second after it changes, and at once when the extension stops or the page closes.

```js
const seen = ext.list("seen", { persist: true, max: 500 });
ext.game.on("userJoin", ({ user }) => {
  if (!seen.find((row) => row.id === user.id)) seen.push({ id: user.id, name: user.name, time: new Date().toLocaleTimeString() });
  else seen.update((row) => row.id === user.id, { time: new Date().toLocaleTimeString() });
});
```

| | |
|---|---|
| `push(...items)` | add to the end; with `max`, the oldest go |
| `remove(what)`, `update(what, changes)` | `what` is an item or a function; `changes` an object or a function of the item, merged into it; both return how many matched |
| `clear()`, `find(fn)`, `filter(fn)`, `map(fn)`, `toArray()`, `length`, `for … of` | |
| `watch(fn)`, `version` | `fn(list)` after every change, returns a function that removes it; `version` counts the changes |

`ext.list(name)` returns the same list every time for the same name. `persist: true` keeps it in the browser under its
name. Windows, tables and lists take it as `rows` and follow it by themselves.

## Packets

```js
ext.packets.intercept("in", "Chat", (m) => {
  m.values.text;                  // fields by name, read by the client's own parser
  m.replace({ text: m.values.text.toUpperCase() });
});
ext.packets.intercept("out", ["StartTyping", "CancelTyping"], (m) => m.block());
ext.packets.intercept("*", (m) => console.log(m.direction, m.name, m.toExpression()));

ext.packets.send("MoveAvatar", { x: 5, y: 3 });
ext.packets.send('{out:Chat}{s:"hi"}{i:0}{i:-1}');
ext.packets.inject("CreditBalance", { balance: 1000 });
const reply = await ext.packets.request("GetCreditsInfo", undefined, "CreditBalance");
```

| | |
|---|---|
| `intercept(direction, filter, fn)`, `on(...)` | `direction` is `"in"`, `"out"` or `"*"`; `filter` a name, an id, a list, a RegExp, a function or `"*"`; returns a function that removes it |
| `send(name, values)`, `send(name, ...args)` | to the hotel: values by field name, or the composer's arguments in order |
| `send(expression)`, `send(id, bytes)`, `send(packet)` | to the hotel as bytes |
| `inject(...)` | the same, into the client, as if the hotel sent it |
| `waitFor(direction, filter, { timeout, where })` | the next matching message; rejects after `timeout` ms (10000, 0 for never) or when the extension stops; `cancel()` on the promise stops waiting without settling it |
| `request(name, values, reply, options)` | send, then wait for the reply |
| `structure(name)` | the fields of a message and the types it was last read with |
| `parse(name, bytes)` | read the bytes of an incoming message with the client's own parser; returns the parser |
| `plain(value)` | a client object as plain data |
| `id(name, direction)`, `name(id, direction)`, `names()` | the message table |

A message in an intercept has `direction`, `name`, `id`, `time`, `values` (fields by name), `args` (outgoing, in
order), `packet`, `parts` (each value read or written with its type), `injected`, and `block()`, `replace(values)`,
`toExpression()`. Changing `m.packet` (`replaceInt`, `replaceString`, `setBytes`, …) sends or reads the changed bytes
instead. `block()` and `replace()` only work while the callback runs; a message kept for later keeps its values as
they were. `send` and `inject` return whether the message went out, and throw for a name the client does not have,
a field the message does not have, or an expression or packet of the other direction.

`oc.Packet` reads and writes the wire format: `readInt`, `readString`, `readBool`, `readShort`, `readByte`,
`readLong`, `readFloat`, `readDouble`, `read("iisb")`, `peek`, `append`, `write`, `replace…`, `hex`, `clone`,
`toExpression`, `Packet.parse(expression)`, `Packet.kindOf(value)`, `Packet.hex(bytes)` and `Packet.fromHex(text)`.
In an expression, `{i:1}` is an int, `{s:"text"}` a string, `{b:true}` a bool, `{u:1}` a short, `{y:1}` a byte,
`{l:1}` a long, `{f:1.5}` a float, `{d:1.5}` a double and `{x:00ff}` raw bytes. A string is at most 65535 bytes as
UTF-8; a longer one throws, and so does reading or replacing past the end of a packet.

## Game

```js
ext.game.me;                      // { id, name, figure, gender, club, and in a room index, x, y, z, dir }
ext.game.room?.users;             // [{ index, id, name, kind, figure, gender, motto, group, x, y, z, dir }]
ext.game.room?.furni;             // [{ id, wall, typeId, className, name, state, ownerId, owner, x, y, z, dir }]
ext.game.room?.wallItems;
ext.game.room?.user("name");

ext.game.on("chat", ({ user, text }) => …);   // also shout, whisper, message (all three)
ext.game.on("userJoin", ({ user }) => …);     // also userLeave, furniAdd, furniMove, furniRemove, roomEnter, roomLeave

ext.game.watch(() => ext.log(ext.game.room?.users.length));   // after the room changed, at most once a frame

ext.game.say("hi"); ext.game.shout("hi"); ext.game.whisper("name", "hi");
ext.game.walk(5, 3); ext.game.dance(); ext.game.wave(); ext.game.sign(2); ext.game.sit();
ext.game.move(item, x, y, dir); ext.game.use(item); ext.game.pickup(item); ext.game.goTo(roomId);
```

| Event | |
|---|---|
| `chat`, `shout`, `whisper`, `message` | `{ type, user, text, style, message }` |
| `userJoin`, `userLeave` | `{ user, message }`; `userLeave` also has `index` |
| `furniAdd`, `furniMove` | `{ item, data, message }`; `item` as in `room.furni`, `data` the client's own |
| `furniRemove`, `roomEnter` | `{ id, message }` |
| `roomLeave` | `{ message }` |
| `login`, `connect`, `disconnect` | as `ext.on` |

The state is read from the client itself, as the client sees it, so it is right after every move and does not depend
on how a packet is laid out. `ext.game.watch(fn)` follows it: room enter and leave, users, furni, wall items, your
rights and your own user; it returns a function that removes it, and a window takes `ext.game` in `watch`.
`dir` is a direction from 0 to 7, the same in `room.users`, `room.furni`, `me` and the `userJoin` and `furni` events.
`walk`, `move`, `use` and `pickup` return whether the message went out; `say`, `whisper` and the other actions
throw when you are not in a room, `whisper` throws without a name to whisper to, and `move`, `use` and `pickup` throw without an item.
`ext.game.engine` and `ext.game.session` are the client's own objects for anything more.

## Windows

`ext.ui` builds windows in the client's own look. You say what is in it; it lays it out.

```js
const state = ext.state({ on: true, greeting: "Welcome!", delay: 3, mode: "chat", picked: null }, { persist: true, keys: ["on", "greeting", "delay", "mode"] });
const greeted = ext.list("greeted", { persist: true, max: 200 });

const view = ext.ui.window({ title: "Auto greet", width: 320, watch: state, command: ":greet", menu: true, shortcut: "Ctrl+Shift+G" }, (ui) => [
  ui.row(ui.avatar(() => ext.game.me?.figure), ui.title(() => `Hello ${ext.game.me?.name}`)),
  ui.toggle("On", state.ref("on")),
  ui.input("Greeting", state.ref("greeting"), { disabled: () => !state.on }),
  ui.row(ui.number("Delay", state.ref("delay"), { min: 0 }), ui.select("Say it as", state.ref("mode"), [["chat", "Chat"], ["whisper", "Whisper"]])),
  ui.section("Greeted", ui.table({
    columns: [{ label: "Time", value: "time", width: 70 }, { label: "Name", value: (row) => row.name }],
    rows: greeted, key: (row) => row.id, selected: state.ref("picked"), follow: true,
  })),
  ui.field("Picked", () => state.picked?.name ?? "-"),
  ui.row(
    ui.button("Test", () => ext.game.say(state.greeting), { kind: "green" }),
    ui.copy("Copy names", () => greeted.map((row) => row.name).join("\n")),
    ui.button("Clear", () => greeted.clear(), { kind: "red", hidden: () => !greeted.length }),
  ),
]);
```

| | |
|---|---|
| `window(options, build)` | `title`, `width`, `x`, `y`, `header` (a banner title), `watch` (states, lists, refs or `ext.game` to follow), `refresh` (ms), `onOpen`, `onClose`, and the ways in: `command` (a word or a list), `menu` (`true` for the title, or a caption) and `shortcut` (toggles it); returns `open`, `close`, `toggle`, `refresh`, `isOpen`, `find(name)`, `dispose` |
| `text(content, { bold, size, color, lines, align })`, `title(content)` | `content` and `color` may be functions, read again on every refresh; text wraps and the window grows to fit |
| `button(label, run, { kind, width })` | `kind` is `"red"` or `"green"` (`red: true` and `green: true` still work) |
| `copy(label, text)` | a button that copies `text` (or what a function returns) and says whether it did |
| `field(label, content, { labelWidth })` | a label on the left (110 px) and a control, a text or a function on the right |
| `image(source, { size })` | a PNG address or data URL, or an extension (`{ icon, name, color }`) whose logo or letter tile to show |
| `pill(content, { kind, width })` | a small coloured label; `kind` is `ok`, `warn`, `bad`, `info`, `in`, `out` or `none` |
| `card(children, { onClick, fill, edge, padding, gap, width })` | a white card; `onClick` makes all of it a button |
| `list({ rows, key, item, height, version })` | a scrolling list in the client's own style: `rows` is an array, a function or an `ext.list`; `item(ui, row)` returns a row's controls, built again when the keys or `version` change |
| `pages(() => key, { key: [...] })` | several pages in one place, the one `key` names is shown: detail views and the like |
| `markdown(text, { height })` | a scrolling text block from markdown |
| `input(label, ref)`, `number(label, ref, { min, max, step })`, `toggle(label, ref)`, `select(label, ref, choices)` | bound to a state key with `state.ref("key")` |
| `ref(state, key)`, `ref([object, key])` | a ref to a state key or to any object's field |
| `table({ columns, rows, key, selected, format, onSelect, selectable, follow, height })` | below |
| `hex(bytes)`, `code(text)`, `avatar(figure, { head })` | |
| `row(...)`, `column(...)`, `section(title, ...)`, `tabs({ Title: [...] }, { onChange })`, `space()`, `separator()` | layout; tabs anywhere but alone at the top get their own tab strip |
| `command(words, run)`, `menu(caption, run)`, `shortcut(combo, run)` | ways in; menu entries go under a line in the settings menu, below openclient. When two extensions take the same command, the last one runs it until it stops |
| `toast(message, { title, duration })`, `confirm(message, { title, yes, no })` | a short note, and a yes or no |
| `layout(xml, options)` | a window from the client's own layout XML: below |
| `build(xml)`, `windowManager`, `desktop()` | the client's own window XML, for anything the rest does not cover; add what `build` returns to `desktop()` to show it |
| `styles(type)` | the styles the skins have for a window type such as `button`, as `{ style, intent, theme }`, with `themeOf(style)` and `convert(theme, style)`; `null` before the skins load |
| `xml.banner`, `xml.sidebar`, `xml.card`, `xml.well`, `xml.field`, `xml.label`, `xml.picture`, `xml.action`, `xml.background`, `xml.container` | parts for laying out a window by hand in the client's style, the way the openclient and packet windows are made; each returns XML |
| `xml.frame`, `xml.header`, `xml.tabs`, `xml.box`, `xml.panel`, `xml.text`, `xml.input`, `xml.button`, `xml.checkbox`, `xml.node`, `xml.variable` | the plainer parts the controls above are built from |
| `bitmap(address)` | a PNG address or data URL as a bitmap for a `picture`; resolves once it has loaded |
| `controls(view)` | `find`, `setText`, `show`, `tint`, `valueOf`, `fill`, `check`, `onClick`, `onChange`, `on` for a window built by hand |
| `tableView(container, columns, selectable)`, `Row` | the client's own table in a window built by hand, and a row for it |
| `markdownBlocks(text)` | markdown as a list of `{ kind, text }` blocks: `h1`, `h2`, `p`, `li`, `code` |

Every control takes `width` (pixels, used in a row), `hidden` and `disabled`, each a value or a function read again on every refresh;
a disabled control is dimmed and does nothing. A window remembers where it was moved, per extension, under its `id`
(the title unless given, `false` for none). `command`, `menu` and `shortcut` go away with `dispose()`.

A table column is a row key (`"name"`), a `[key, label, width, align]` list, or `{ label, value, width, align }`,
where `value` is a row key or a function of the row. A `width` up to 1 is a share of the table's width (`0.3`), above 1
it is pixels; columns without one share what is left. `format(row, key)` gives the text of the key columns. `rows`
is an array, a function or an `ext.list`. `key(row, index)` only tells rows apart, for `selected` and to keep the
selection; it is not shown. `selected` is a ref that follows the selected row both ways. A table draws again when the
text of any cell changes, so rows may be changed in place.

Colours (`color` of `text`, `fill` and `edge` of `card`, the `xml` parts, `color` of a layout window) are `#rrggbb`,
`rrggbb`, `aarrggbb`, `0x…` or a number.

### Layouts

`ext.ui.layout(xml, options)` shows a window from the client's own layout XML: a whole `<layout>`, a `<window>` or a
single element, or the file name of one listed under `layouts` in `extension.json` (an unknown name throws). Design them in
[openGlaze](https://github.com/habbolab/openglaze), which also writes the script below.

```js
const state = ext.state({ greeting: "Welcome!", on: true }, { persist: true });
const win = ext.ui.layout("windows/main.xml", { menu: "Greeter", command: ":greeter", center: true });

win.bind("greeting", state.ref("greeting"));
win.bind("on", state.ref("on"));
win.click("save", () => win.text("status", "Saved").color("status", "#3f9b4c"));
win.on("hotel", "change", () => ext.log(win.value("hotel")));
win.open();
```

| | |
|---|---|
| options | `title` (the caption, when the root is a frame), `x`, `y`, `center`, and the ways in: `menu`, `command`, `shortcut` |
| `open()`, `close()`, `toggle()`, `isOpen`, `dispose()` | `open` before the game has started opens it once it has; `header_button_close` closes it |
| `element`, `find(name)` | the client's window and any element in it by name |
| `text(name)`, `text(name, value)` | read or set a caption |
| `value(name)`, `value(name, value)` | read or set the text of an input |
| `checked(name)`, `checked(name, on)` | read or set a checkbox or radio button |
| `show(name, visible)`, `enable(name, enabled)`, `color(name, colour)` | |
| `on(name, type, fn)`, `click(name, fn)` | `type` is `click`, `change`, `select` or a client event such as `WE_UNSELECTED`; `fn(event, element)`; returns a function that removes it |
| `bind(name, ref)` | keep an input, checkbox or radio button and a ref the same, both ways; `value` and `checked` set the ref too |

The setters return the window, so they chain. Handlers and binds added before the window is first opened are
attached when it is built.

### HTML windows

For a window the controls above do not cover, `ext.ui.html(options, build)` makes one in HTML. It wears the client's
own skin: the frame, title bar, close button, buttons, checkboxes, tabs, inputs, dropdowns and scroll bars are cut from
the client's skin images. An HTML window is laid over the game, so it always stays above the client's own windows and
menus; prefer `ext.ui.window` for anything players keep open. `build(h, view)` returns its content;
`h(tag, props, ...children)` makes an element (`on…` props are listeners); it is also `ext.ui.h`. The options are
`title`, `width`, `height`, `watch`, `onOpen` and `onClose`.

```js
const state = ext.state({ query: "" });
const view = ext.ui.html({ title: "Finder", width: 420, height: 360, watch: state }, (h, v) => [
  h("div", { class: "oc-bar" }, h("input", { class: "oc-input oc-search oc-grow", oninput: (e) => (state.query = e.target.value) })),
  v.list(h("div", { class: "oc-scroll oc-pad oc-stack" }), () => ext.game.room?.users.filter((u) => u.name.includes(state.query)) ?? [],
    (user) => user.index, (user) => h("div", { class: "oc-card oc-pad" }, user.name)),
]);
```

| | |
|---|---|
| `view.effect(fn)` | run `fn` now and on every refresh |
| `view.text(fn)`, `view.show(element, fn)` | text that follows `fn`, an element shown while `fn` is true |
| `view.list(container, items, key, render, update)` | keyed children that follow `items()` |
| `view.rows(container, items, { height, render, update, follow })` | a long list that only draws the rows in sight |
| `view.tabs([{ title, content, count }])` | tabs, with `select(title)` |
| `view.refresh()`, `view.setTitle(text)`, `open`, `close`, `toggle`, `isOpen` | |

Classes for the client's look: `oc-bar`, `oc-scroll`, `oc-pad`, `oc-stack`, `oc-row`, `oc-grow`, `oc-card`,
`oc-section`, `oc-section-title`, `oc-field`, `oc-label`, `oc-help`, `oc-input`, `oc-search`, `oc-button`,
`oc-primary`, `oc-danger`, `oc-small`, `oc-pill` (`oc-ok`, `oc-warn`, `oc-bad`, `oc-info`, `oc-in`, `oc-out`),
`oc-switch` (a checkbox, with `aria-checked`), `oc-segment` (buttons with `aria-pressed`), `oc-table`, `oc-thead`,
`oc-trow`, `oc-cell`, `oc-kv`, `oc-code`, `oc-mono`, `oc-muted`, `oc-empty`, `oc-note`. Keys typed in a window stay
in it.

## The lower level

`oc` itself has what the extension API is built on, for what it does not cover: `oc.class(name)` (any class of the
client by name), `oc.wrap`, `oc.get` and `oc.set` (private fields too, as `"#name"`), `oc.onMessage`, `oc.send`,
`oc.inject`, `oc.sendRaw`, `oc.injectRaw`, `oc.tap.incoming` and `oc.tap.outgoing` (every message, with `block()` and
`setBytes()`), `oc.mapIds` (change ids on the wire), `oc.assets.override` (change or replace an asset bundle),
`oc.release` and `oc.session`. Nothing done through `oc` belongs to an extension, so it stays when the extension
stops; `oc.wrap`, `oc.mapIds` and `oc.assets.override` return a function that takes it back, and `ext.wrap`,
`ext.mapIds`, `ext.tap` and `ext.assets` do so by themselves. Overrides of one bundle add up: every change runs in
order, and the last address given replaces the bundle.

| | |
|---|---|
| `oc.useProtocol(data)` | connect with another release's protocol file (ids, hello, key); call it before the session starts |
| `oc.onMessage(name, fn)` | `fn(parser, event)` for every incoming message of that name; returns a function that removes it |
| `oc.send(name, ...args)` | build the composer with these arguments and send it; returns whether it went out |
| `oc.inject(name, values)` | hand the client an incoming message with these fields, by the names `values` shows; it passes the taps first; returns how many handlers got it |
| `oc.tap.incoming(fn)`, `oc.tap.outgoing(fn)` | every message before the client reads or sends it; returns a function that removes it. An incoming message the client can not read comes with `failed`: `setBytes` repairs it, and the repaired message then comes again with `repaired` |
| `oc.onAnyMessage(fn)`, `oc.onAnySend(fn)` | every message after the client read it or as it sends it, with its values and bytes; returns a function that removes it |
| `oc.messages()` | the ids of every message class: `{ events, composers }`, by class name |
| `oc.ready(work)` | hold the game back until `work` (a promise, or a function returning one) is done |
| `oc.login(ticket)`, `oc.waiting` | a session with an empty ticket starts the game without logging in, so its windows work before the login; `oc.login` logs in with the ticket, and `oc.waiting` is true until then |
| `oc.texts()` | load the hotel's texts while the game waits for the login, so windows show them instead of their keys |
| `oc.script(address, data)` | load a script, with `data` as its `data-` attributes |
| `oc.base()`, `oc.on(type, fn)` | the address of the folder of the running script, and openclient's own `ext.on` |

`oc.settings(section, id)` opens the openclient window on `extensions`, `store`, `updates` or `settings`, in any case;
`id` picks an extension in `extensions` or `store`. `oc.packetLog.open()` opens the packet window. `oc.extensions` is
what the window uses:

| | |
|---|---|
| `list()`, `info(id)` | the installed extensions, and what one's `extension.json` says |
| `resolve(source, { id, commit })`, `resolveFiles(files)` | read an extension from a link, or from picked files or a zip, without installing it |
| `install(source, { id, commit, store, temporary })` | install it; `source` is a link or a list of files |
| `enable(id, on)`, `restart(id)`, `remove(id)` | each returns `{ live }`, false when a reload is needed to finish; an extension that fails to start is stopped, keeps its `errors` in `list()`, and starts again on the next `enable` or `restart` |
| `open(id)` | run the extension's menu entry, which opens its window; `opens` in `list()` says if it has one |
| `store()`, `readme(item)`, `update(record, listed)` | the store's list (`needs` is the build day an entry needs when this client is older), an extension's readme, and the newer version when there is one (`update` rejects when GitHub cannot be asked) |
| `setSetting(key, value)`, `storeAddress()`, `defaultStore()` | the window's own settings, and where the store list comes from |

An extension installed with `temporary: true` runs until the next start: a normal start removes it without running it.
Tools that try an extension out in the client, as openGlaze does, install it this way, so nothing stays behind when
the page is closed before the tool removes it.

`index.html?embed` starts the game without the start page and without a login, for a page that shows the client in
an iframe of its own and draws windows with it. `hotel` picks the hotel (`com`, `nl`, `de`, `fr`, `it`, `es`, `fi`,
`com.br` or `com.tr`; `com` when not given), and the page around the client shows through where the game draws
nothing. Only the built-in extensions and temporary ones run there; the player's own extensions stay installed but do
not start, and the start page's settings are not changed. The windows show the hotel's texts, in its language.

A program that shows openclient and has logged in itself sets `openclientLaunch` before the page's scripts run, and
the game goes straight in: `session` is what the client connects with (`server`, `ticket`, `websocketUrl`,
`websiteUrl`, and `gamedataUrl` when it is not the usual copy), `hotel` and `version` pick the protocol as the start
page does (`auto`, `beta` or a number), and `report` is called with `in` and `out` as the login succeeds and ends.

## Compared with traditional scripting

Traditional packet scripting runs outside the game: a proxy between the client and the server sees bytes, and an
extension talks to that proxy.

| | Traditional scripting | openclient |
|---|---|---|
| Where it runs | a separate program, a proxy in between | inside the client |
| Message names and fields | from a shared list, behind after every update | the client's own, always the release you play |
| Reading a message | by hand, in order, from bytes | by field name, as the client's parser read it, or as bytes |
| Room, users, furni | rebuilt from packets by every extension | read from the client, as it shows them |
| Interface | a separate window from another toolkit | windows in the game, in its own look |
| Changing the client | not possible | any class, method or asset |
| Turning one off | restart it | takes everything back at once |
| Installing | download and run a program | the store, a link or a file |
| Editor support | none for messages | types for every message and field |

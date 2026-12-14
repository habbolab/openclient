# Writing extensions

An extension is a folder with an `extension.json` and one or more scripts. The scripts run inside the client, before
the game starts, with a global `oc`.

```json
{
 "name": "Auto greet",
 "description": "Says hello to everyone who walks into the room.",
 "author": "you",
 "version": "1.0.0",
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
opened from disk.

`uses` tells players what the extension does (`packets`, `send`, `game`, `storage`); the store shows it. `settings`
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
| `ext.state(initial, { persist })` | an object that tells windows when it changes; `persist: true` keeps it in the browser, a string keeps it under that name |
| `ext.settings` | the values of the `settings` in `extension.json` |
| `ext.storage` | `get(key, fallback)`, `set(key, value)`, `remove(key)`, `all()`, `clear()`, kept per extension |
| `ext.wrap(class, method, function (next, ...args) { … })` | replace a method of any client class; `this` is the object, `next(...args)` runs the method |
| `ext.on(type, fn)` | `connect`, `disconnect`, `login`, `extension-started`, `extension-stopped`, `extension-error`, and the game events as `game:chat` and so on |
| `ext.listen(target, type, fn)` | a DOM listener |
| `ext.setTimeout(fn, ms)`, `ext.setInterval(fn, ms)` | timers |
| `ext.own(fn)` | run `fn` when the extension stops |
| `ext.guard(fn, what)` | `fn` wrapped so an error is kept on the extension instead of thrown, and it does nothing once the extension stops |
| `ext.fail(error, what)` | keep an error on the extension, as a callback that throws does |
| `ext.dispose()` | stop the extension and take everything back |
| `ext.log(...)`, `ext.errors` | logging, and the last 25 errors |

`wrap`, `on`, `listen`, `setTimeout`, `setInterval` and `own` return a function that undoes it early; the one from
`own` runs `fn` at once.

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
| `waitFor(direction, filter, { timeout, where })` | the next matching message |
| `request(name, values, reply, options)` | send, then wait for the reply |
| `structure(name)` | the fields of a message and the types it was last read with |
| `parse(name, bytes)` | read the bytes of an incoming message with the client's own parser; returns the parser |
| `plain(value)` | a client object as plain data |
| `id(name, direction)`, `name(id, direction)`, `names()` | the message table |

A message in an intercept has `direction`, `name`, `id`, `time`, `values` (fields by name), `args` (outgoing, in
order), `packet`, `parts` (each value read or written with its type), `injected`, and `block()`, `replace(values)`,
`toExpression()`. Changing `m.packet` (`replaceInt`, `replaceString`, `setBytes`, …) sends or reads the changed bytes
instead.

`oc.Packet` reads and writes the wire format: `readInt`, `readString`, `readBool`, `readShort`, `readByte`,
`readLong`, `readFloat`, `readDouble`, `read("iisb")`, `peek`, `append`, `write`, `replace…`, `hex`, `clone`,
`toExpression`, `Packet.parse(expression)`, `Packet.kindOf(value)`, `Packet.hex(bytes)` and `Packet.fromHex(text)`.
In an expression, `{i:1}` is an int, `{s:"text"}` a string, `{b:true}` a bool, `{u:1}` a short, `{y:1}` a byte,
`{l:1}` a long, `{f:1.5}` a float, `{d:1.5}` a double and `{x:00ff}` raw bytes.

## Game

```js
ext.game.me;                      // { id, name, figure, gender, club, and in a room index, x, y, z, dir }
ext.game.room?.users;             // [{ index, id, name, kind, figure, gender, motto, group, x, y, z, dir }]
ext.game.room?.furni;             // [{ id, wall, typeId, className, name, state, ownerId, owner, x, y, z, dir }]
ext.game.room?.wallItems;
ext.game.room?.user("name");

ext.game.on("chat", ({ user, text }) => …);   // also shout, whisper, message (all three)
ext.game.on("userJoin", ({ user }) => …);     // also userLeave, furniAdd, furniMove, furniRemove, roomEnter, roomLeave

ext.game.say("hi"); ext.game.shout("hi"); ext.game.whisper("name", "hi");
ext.game.walk(5, 3); ext.game.dance(); ext.game.wave(); ext.game.sign(2); ext.game.sit();
ext.game.move(item, x, y, dir); ext.game.use(item); ext.game.pickup(item); ext.game.goTo(roomId);
```

The state is read from the client itself, as the client sees it, so it is right after every move and does not depend
on how a packet is laid out. `ext.game.engine` and `ext.game.session` are the client's own objects for anything more.

## Windows

`ext.ui` builds windows in the client's own look. You say what is in it; it lays it out.

```js
const state = ext.state({ on: true, greeting: "Welcome!", delay: 3, mode: "chat" });

const view = ext.ui.window({ title: "Auto greet", width: 320, watch: state }, (ui) => [
  ui.row(ui.avatar(() => ext.game.me?.figure), ui.title(() => `Hello ${ext.game.me?.name}`)),
  ui.toggle("On", state.ref("on")),
  ui.input("Greeting", state.ref("greeting")),
  ui.row(ui.number("Delay", state.ref("delay"), { min: 0 }), ui.select("Say it as", state.ref("mode"), [["chat", "Chat"], ["whisper", "Whisper"]])),
  ui.section("Greeted", ui.table({ columns: ["time", "name"], rows: () => log, follow: true })),
  ui.row(ui.button("Test", () => ext.game.say(state.greeting)), ui.button("Clear", () => (log.length = 0), { red: true })),
]);

ext.ui.command(":greet", () => view.open());
ext.ui.menu("Auto greet", () => view.open());
ext.ui.shortcut("Ctrl+Shift+G", () => view.toggle());
```

| | |
|---|---|
| `window(options, build)` | `title`, `width`, `x`, `y`, `header` (a banner title), `watch` (states to follow), `refresh` (ms), `onOpen`, `onClose`; returns `open`, `close`, `toggle`, `refresh`, `isOpen`, `find(name)`, `dispose` |
| `text(content, { bold, size, color, lines, align })`, `title(content)` | `content` and `color` may be functions, read again on every refresh |
| `button(label, run, { red, green, hidden, disabled })` | `hidden` and `disabled` may be functions |
| `image(source, { size })` | a PNG address or data URL, or an extension (`{ icon, name, color }`) whose logo or letter tile to show |
| `pill(content, { kind, width })` | a small coloured label; `kind` is `ok`, `warn`, `bad`, `info`, `in`, `out` or `none` |
| `card(children, { onClick, fill, edge, padding })` | a white card; `onClick` makes all of it a button |
| `list({ rows, key, item, height, version })` | a scrolling list in the client's own style: `item(ui, row)` returns a row's controls, built again when the keys or `version` change |
| `pages(() => key, { key: [...] })` | several pages in one place, the one `key` names is shown: detail views and the like |
| `markdown(text, { height })` | a scrolling text block from markdown |
| `input(label, ref)`, `number(label, ref, { min, max, step })`, `toggle(label, ref)`, `select(label, ref, choices)` | bound to a state key with `state.ref("key")` |
| `ref(state, key)`, `ref([object, key])` | a ref to a state key or to any object's field |
| `table({ columns, rows, key, format, onSelect, selectable, follow, height })` | `rows` is a list or a function; `follow` keeps it scrolled to the end |
| `hex(bytes)`, `code(text)`, `avatar(figure, { head })` | |
| `row(...)`, `column(...)`, `section(title, ...)`, `tabs({ Title: [...] })`, `space()`, `separator()` | layout |
| `command(words, run)`, `menu(caption, run)`, `shortcut(combo, run)` | ways in; menu entries go under a line in the settings menu, below openclient |
| `toast(message)`, `confirm(message)` | a short note, and a yes or no |
| `build(xml)`, `windowManager`, `desktop()` | the client's own window XML, for anything the rest does not cover; add what `build` returns to `desktop()` to show it |
| `xml.banner`, `xml.sidebar`, `xml.card`, `xml.well`, `xml.field`, `xml.label`, `xml.picture`, `xml.action`, `xml.background`, `xml.container` | parts for laying out a window by hand in the client's style, the way the openclient and packet windows are made; each returns XML |
| `xml.frame`, `xml.header`, `xml.tabs`, `xml.box`, `xml.panel`, `xml.text`, `xml.input`, `xml.button`, `xml.checkbox`, `xml.node`, `xml.variable` | the plainer parts the controls above are built from |
| `bitmap(address)` | a PNG address or data URL as a bitmap for a `picture`; resolves once it has loaded |
| `controls(view)` | `find`, `setText`, `show`, `tint`, `valueOf`, `fill`, `check`, `onClick`, `onChange`, `on` for a window built by hand |
| `tableView(container, columns, selectable)`, `Row` | the client's own table in a window built by hand, and a row for it |
| `markdownBlocks(text)` | markdown as a list of `{ kind, text }` blocks: `h1`, `h2`, `p`, `li`, `code` |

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
`oc.release` and `oc.session`.

| | |
|---|---|
| `oc.useProtocol(data)` | connect with another release's protocol file (ids, hello, key); call it before the session starts |
| `oc.onMessage(name, fn)` | `fn(parser, event)` for every incoming message of that name; returns a function that removes it |
| `oc.send(name, ...args)` | build the composer with these arguments and send it |
| `oc.inject(name, values)` | hand the client an incoming message with these parser fields; returns how many handlers got it |
| `oc.tap.incoming(fn)`, `oc.tap.outgoing(fn)` | every message before the client reads or sends it; returns a function that removes it. An incoming message the client can not read comes with `failed`: `setBytes` repairs it, and the repaired message then comes again with `repaired` |
| `oc.onAnyMessage(fn)`, `oc.onAnySend(fn)` | every message after the client read it or as it sends it, with its values and bytes; returns a function that removes it |
| `oc.messages()` | the ids of every message class: `{ events, composers }`, by class name |
| `oc.ready(work)` | hold the game back until `work` (a promise, or a function returning one) is done |
| `oc.login(ticket)`, `oc.waiting` | a session with an empty ticket starts the game without logging in, so its windows work before the login; `oc.login` logs in with the ticket, and `oc.waiting` is true until then |
| `oc.script(address, data)` | load a script, with `data` as its `data-` attributes |
| `oc.base()`, `oc.on(type, fn)` | the address of the folder of the running script, and openclient's own `ext.on` |

`oc.settings(section, id)` opens the openclient window on `extensions`, `store`, `updates` or `settings`, in any case;
`id` picks an extension in `extensions` or `store`. `oc.packetLog.open()` opens the packet window. `oc.extensions` is
what the window uses:

| | |
|---|---|
| `list()`, `info(id)` | the installed extensions, and what one's `extension.json` says |
| `resolve(source, { id, commit })`, `resolveFiles(files)` | read an extension from a link, or from picked files or a zip, without installing it |
| `install(source, { id, commit, store })` | install it; `source` is a link or a list of files |
| `enable(id, on)`, `restart(id)`, `remove(id)` | each returns `{ live }`, false when a reload is needed to finish |
| `open(id)` | run the extension's menu entry, which opens its window; `opens` in `list()` says if it has one |
| `store()`, `readme(item)`, `update(record, listed)` | the store's list, an extension's readme, and the newer version when there is one |
| `setSetting(key, value)`, `storeAddress()`, `defaultStore()` | the window's own settings, and where the store list comes from |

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

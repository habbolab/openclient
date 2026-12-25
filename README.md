# openclient

The official Habbo HTML5 client as readable source, with extensions that can change any window and any packet.
It runs in your browser, there is nothing to install, and you log in with your own Habbo account.

![The start page](docs/images/start.png)

**[Play in your browser](https://habbolab.github.io/openclient)** ·
**[Download](https://github.com/habbolab/openclient/releases/latest)** ·
**[Extension store](https://github.com/habbolab/extensions)** ·
**[Write an extension](docs/extensions.md)**

## Start playing

openclient is plain HTML and JavaScript. There is no server to run, no app to install and no account to make: it
runs in your browser and connects straight to Habbo. Pick the way that suits you:

| Way | How | Good to know |
|---|---|---|
| Online | open [habbolab.github.io/openclient](https://habbolab.github.io/openclient) | nothing to download, always the newest version |
| From your computer | download openclient.zip from the [latest release](https://github.com/habbolab/openclient/releases/latest), unzip it and double-click index.html | works from the folder, and stays on the version you downloaded until you download a new one |
| On your own website | put the unzipped folder on any web server, or [build it yourself](#build-it) | any static hosting works; nothing runs on the server |

Then, whichever way you picked:

1. Log in on the Habbo site, open the hotel and copy your login ticket. A ticket works once and only for a few
   minutes, so copy a fresh one each time.
2. Paste it on the start page and press Play. openclient finds your hotel from the ticket.

## What you get

![The extension store and the packet window](docs/images/overview.png)

- **The real client.** The same code and assets Habbo ships, so rooms, furni, the catalog and every window work
  as you know them.
- **Extensions.** Small scripts that add windows, commands and tools. Install them from the store in one click,
  turn them off at any time; they stop at once, without a reload.
- **A packet window.** Every message between the client and the hotel: filter, inspect, send, inject and repeat.
  Open it with Ctrl+Shift+P, or type :packets in a room.
- **Any Habbo version.** When Habbo releases a new version, openclient can usually connect to it without an update.
  See [Versions](#versions).

## Extensions

![Extensions from the store: Catalog watch, Outfits and Packet triggers](docs/images/extensions.png)

In the game, open the settings menu at the top right, pick openclient and then Store to browse what is available.
You can also add an extension that is not in the store, from a link (a GitHub repository or an extension.json
address) or from a file (a zip, or the extension's files).

An extension can do anything the client can, with the account you are logged in with. Store extensions marked as
reviewed have had their code read; for anything else the client asks you to confirm, so only install what you
trust.

Writing one takes a few lines:

```js
const ext = oc.extension();
ext.packets.intercept("out", ["StartTyping", "CancelTyping"], (m) => m.block());
ext.game.on("chat", ({ user, text }) => text === "!wave" && ext.game.wave());
ext.ui.command(":hello", () => ext.ui.toast(`Hello ${ext.game.me.name}`));
```

The [extension guide](docs/extensions.md) covers the whole API, windows in the game's own look, hot reload while
you work and types for your editor. The [store](https://github.com/habbolab/extensions) is full of examples.

To design a window in Habbo's own layout XML, use [openGlaze](https://habbolab.github.io/openglaze/). It draws your
window with the real client and gives you the XML, a script that opens it with `ext.ui.layout`, or a whole extension.

## Versions

Habbo changes its packet ids with every release. Version, next to Play, picks which release to talk:

| Choice | What it does |
|---|---|
| Public | the release your hotel runs now; the right choice almost always |
| Beta | the release the sandbox hotel runs |
| The numbers after it | every older release with a protocol file in the [gamedata copy](https://github.com/habbolab/gamedata) or in src/protocols |

Protocol files are made for every new Habbo release within a day, so a build keeps working when the hotels move on.
Windows that Habbo adds in a new release need a new build of openclient.

## Questions

**My ticket does not work.** Tickets work once and expire after a few minutes. Copy a new one and paste it right
away. If the start page says it did not work in any hotel, the ticket is used or expired.

**It says the gamedata could not load.** A hotel only gives its gamedata to its own pages, so openclient reads a copy
from [habbolab/gamedata](https://github.com/habbolab/gamedata). Check that the gamedata address under Settings on
the start page is empty or points to a working copy.

**I opened it from my disk and see a warning.** Pages opened from disk share their storage, so another file you open
in the same browser could change your extensions. Use the online version, or serve the folder from any web server.

**Is it allowed?** openclient connects like the official client and uses your own account. What you do with
extensions is up to you; tools that automate play can break the Habbo Way.

## For developers

### Build it

You need [Node 22](https://nodejs.org) or newer.

```sh
npm ci
npm run build
```

The build lands in release/, and release/current always points to the newest one. Open its index.html from disk,
or put the folder on any web server. Run `npm test` for the tests.

`npm run build` is `node openclient.mjs build --packed`. More options:

| Option | What it does |
|---|---|
| --packed | makes every file a script, so the build also opens from disk |
| --zip | puts a zip of the build next to it; needs the zip command |
| --readable | keeps the code readable instead of minified |
| --gamedata *address* | reads the gamedata from another copy; {hotel} in it becomes the hotel |
| --protocol *name* | connects with protocols/*name*.json instead of the built-in protocol |
| --with, --without | adds an extension folder from extensions/ to the build, or leaves a built-in one out |
| --out *folder* | writes the build somewhere else |

On Windows, release/current is a directory junction instead of a symlink.

`node openclient.mjs patches` lists every change to the original client, and `node openclient.mjs types` writes the
message types for extensions.

### How it works

Habbo's client is a single bundled script. openclient keeps it unpacked: one file per class, every class, binding
and member with a readable name. Compiled back, it is the same program Habbo ships, plus a small set of changes.
Each change is wrapped in a patch comment that says what it does, so it is easy to review and to carry over to a new
Habbo release.

The tool behind that is [unbobba](https://github.com/habbolab/unbobba). It takes out what Habbo's build scrambles,
gives everything its name, and proves that the result is still the same program.

On top of that sit openclient's own parts: the extension API in [src/sdk](src/sdk), a cache for assets, the start
page and the built-in windows, which are extensions themselves.

| Folder | What is in it |
|---|---|
| [src/code](src/code) | the client, one file per class, in folders by package |
| [src/code/openclient](src/code/openclient) | what openclient adds to it: extension hooks, the asset cache, protocol files, loading from disk |
| [src/sdk](src/sdk) | the extension API: packets, the game, windows, the store |
| [src/assets](src/assets) | the client's images, layouts and texts, one file per entry |
| [extensions](extensions) | the built-in extensions: [start page](extensions/start), [openclient window](extensions/settings), [packets](extensions/packets) |
| [docs](docs), [types](types) | the extension guide, and types for the API and every message |
| [tools](tools), [test](test) | the build, the screenshot check and the tests |

### New Habbo releases

unbobba checks for a new release every ten minutes. When there is one, habbolab[bot] opens a pull request here with
the new code merged in, under the names it already had. What is new gets its names in that same pull request, so every
Habbo release is one commit that shows exactly what Habbo changed.

### Protocol files

A protocol file tells the client how a release talks. Every field is optional:

| Field | What it sets |
|---|---|
| events, composers | the id on the wire of each message; a message that is not listed is neither sent nor read |
| hello | the release, type and capabilities the first message sends |
| subprotocol | the WebSocket subprotocol to offer |
| key | the modulus (hex) of the key exchange; an empty key turns the exchange off |
| words, wordsFor | texts that differ on the wire, swapped both ways; wordsFor does it per message |

Files in src/protocols ship with the build and show up in the Version list too.

### Releases

Every push to main is checked, built and published by GitHub Actions: the build goes live on GitHub Pages and
openclient.zip is attached to the [latest release](https://github.com/habbolab/openclient/releases/latest).

### Screenshots

The check opens the build in Chrome, takes a picture of the start page and every built-in window, and compares them
with the pictures in test/screens. The step fails when more than 1.5% of a picture changed; until the pictures in
test/screens come from a CI run it does not fail the check, and the release does not run it. Pictures are taken with a
fixed release name, clock, time zone, Habbo versions and an empty store. When a window changes on purpose, update the
pictures and commit them with the change:

```sh
npm run build
node tools/screens.mjs --update
```

This writes the start page, extensions, updates, settings and packets pictures to test/screens, and leaves them as
they were when any picture fails. The store is left out. Every check run also keeps its pictures as the screens artifact; if pictures taken on
your computer differ from the ones CI takes, copy those five from a good run instead.

### Contributing

Issues and pull requests are welcome. Keep changes to the original client inside patch comments, run `npm test`
and `npm run build` before you open a pull request, and add a picture when you change a window.

## Credits

openclient is not affiliated with, endorsed or sponsored by Habbo or Sulake. The Habbo client, its assets and the
name Habbo belong to Sulake.

The [MIT license](LICENSE) covers openclient's own code: the build, the tools, the tests, the extension API in
src/sdk, src/code/openclient and the built-in extensions. The Habbo client code and assets belong to Sulake and are
not covered by it.

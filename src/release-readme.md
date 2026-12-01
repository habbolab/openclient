# openclient

Open index.html in a browser. Log in on the Habbo site, copy your login ticket, paste it and press Play.

| File | What it is |
|---|---|
| index.html, launcher.js | the page and the client |
| client.json.js | the settings: the gamedata address, the extensions to load, and optionally protocol and key |
| bundles/ | the client's assets |
| protocols/ | protocol files this build carries, if any |
| extensions/ | the built-in extensions, each in a folder of its own |

Every file is a script, so the folder works from disk and from any web server. Opened from disk, other files you
open in the same browser share its storage; serve the folder if that matters to you.

Add extensions in the game: the settings menu at the top right, then openclient, then Store, a link or a file.

Source, documentation and the extension guide: https://github.com/habbolab/openclient

openclient is not affiliated with Habbo or Sulake. The Habbo client, its assets and the name Habbo belong to Sulake.

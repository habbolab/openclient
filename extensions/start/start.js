(() => {
  const HOTELS = ["com", "nl", "de", "fr", "it", "es", "fi", "com.br", "com.tr"];
  const LANGUAGES = { nl: "nl", de: "de", fr: "fr", it: "it", es: "es", fi: "fi", pt: "com.br", tr: "com.tr" };
  const TICKET = /^(?:hh([a-z]{2})\.)?([0-9a-z-]{16,120}\.v\d+)(?:\..*)?$/i;
  const SERVERS = { us: "com", br: "com.br", tr: "com.tr" };
  const KEY = "openclient.start";
  const TRYING = "openclient.start.trying";
  const WAIT = 8000;
  const SOURCE = "https://github.com/habbolab/openclient";
  const HOST = "game-{hotel}.habbo.com:30001";
  const DATABASE = "openclient";
  const ASSETS = "openclient-assets";
  const OWN_KEY = /^(?:openclient\.|habbo\.|habbo-air-cache:|fuselogin$)/;
  const OWN_CACHE = /^openclient/;

  const parse = (text) => {
    const found = TICKET.exec(String(text).trim());
    if (!found) return null;
    const code = found[1]?.toLowerCase();
    const hotel = code ? SERVERS[code] ?? code : null;
    return { ticket: found[2], hotel: HOTELS.includes(hotel) ? hotel : null };
  };
  const session = (hotel, ticket, { source = "", host = HOST } = {}) => {
    const code = hotel.split(".").at(-1);
    const game = code === "com" ? "us" : code;
    const gamedata = source ? source.replace("{hotel}", code) : "";
    return {
      server: `hh${game}`,
      ticket,
      websocketUrl: `wss://${host.replace("{hotel}", game)}/websocket`,
      websiteUrl: `https://www.habbo.${hotel}`,
      ...(gamedata ? { gamedataUrl: gamedata } : {}),
    };
  };
  const order = (language, last) => [...new Set([last, LANGUAGES[String(language ?? "").slice(0, 2).toLowerCase()], ...HOTELS].filter((hotel) => HOTELS.includes(hotel)))];
  const releases = (list) => list.filter((major) => /^\d+$/.test(major));
  const knownVersions = (data) => {
    if (!data || typeof data != "object") return null;
    const hotels = data.hotels && typeof data.hotels == "object" ? data.hotels : {};
    return {
      hotels: Object.fromEntries(Object.entries(hotels).map(([hotel, major]) => [hotel, String(major)]).filter(([, major]) => releases([major]).length)),
      protocols: releases(Array.isArray(data.protocols) ? data.protocols.map(String) : []),
    };
  };
  const target = (hotel, wanted, known, { major: builtMajor, shipped }) => {
    if (wanted?.startsWith("built:")) {
      const major = wanted.slice("built:".length);
      return { major: shipped.includes(major) ? major : builtMajor, built: true };
    }
    const hotels = known?.hotels ?? {};
    const live = hotels[hotel.split(".").at(-1)];
    const major = String((wanted === "beta" ? hotels.sandbox : wanted && wanted !== "auto" ? wanted : live) ?? "");
    const online = (known?.protocols ?? []).map(String);
    if (online.includes(major)) return { major };
    if (shipped.includes(major)) return { major, built: true };
    const closest = [...online, ...shipped].filter((each) => Number(each) <= Number(major)).sort((a, b) => b - a)[0];
    if (!closest) return { major: builtMajor, built: true, wanted: major };
    return { major: closest, built: !online.includes(closest), wanted: major };
  };
  const versionChoices = (hotel, known, build) => {
    const latest = { value: "auto", major: target(hotel, "auto", known, build).major, kind: "public" };
    const beta = known?.hotels?.sandbox ? [{ value: "beta", major: target("sandbox", "beta", known, build).major, kind: "beta" }] : [];
    const online = (known?.protocols ?? []).map(String);
    const older = [...new Set([...online, ...build.shipped])]
      .filter((major) => ![latest, ...beta].some((choice) => choice.major === major))
      .sort((a, b) => b - a)
      .map((major) => ({ value: online.includes(major) ? major : `built:${major}`, major, kind: "older" }));
    return [latest, ...beta, ...older];
  };
  const ownKey = (key) => OWN_KEY.test(key);
  const ownCache = (name) => OWN_CACHE.test(name);
  const clearKeys = (store) => {
    for (const key of Array.from({ length: store.length }, (_, at) => store.key(at)).filter(ownKey)) store.removeItem(key);
  };
  const clearCaches = async (store) => {
    for (const name of (await store.keys()).filter(ownCache)) await store.delete(name);
  };
  if (typeof oc == "undefined") return void (globalThis.startPage = { HOTELS, parse, session, order, knownVersions, target, versionChoices, ownKey, ownCache, clearKeys, clearCaches });

  const MARK = `<svg class="oc-mark" viewBox="0 0 56 64" aria-hidden="true"><g stroke-width="2.5" stroke-linejoin="round"><path d="M28 6 52 18 28 30 4 18Z" class="oc-mark-top"/><path d="M4 18 28 30v28L4 46Z" class="oc-mark-left"/><path d="M52 18 28 30v28l24-12Z" class="oc-mark-right"/></g></svg>`;
  const here = oc.base();
  const query = new URLSearchParams(location.search);
  const embed = query.has("embed");

  const read = (store, key) => {
    try {
      return JSON.parse(store.getItem(key) ?? "null");
    } catch {
      return null;
    }
  };
  const write = (store, key, value) => {
    try {
      if (value == null) store.removeItem(key);
      else store.setItem(key, JSON.stringify(value));
    } catch {}
  };
  const saved = () => read(localStorage, KEY) ?? {};
  const save = (values) => write(localStorage, KEY, { ...saved(), ...values });
  const defaultSource = () => String(oc.release.config?.gamedata ?? "");
  const source = () => saved().source ?? defaultSource();
  const host = () => saved().host ?? HOST;
  const forget = (name) =>
    new Promise((done) => {
      const request = indexedDB.deleteDatabase(name);
      request.onsuccess = request.onerror = request.onblocked = () => done();
    });
  const clearCache = async () => {
    await forget(ASSETS);
    if (globalThis.caches) await clearCaches(caches);
  };
  const clearStorage = async () => {
    clearKeys(localStorage);
    clearKeys(sessionStorage);
    await forget(DATABASE);
  };
  const sessionFor = (hotel, ticket) => session(hotel, ticket, { source: source(), host: host() });

  const prepared = new Set();
  const prepare = async (hotel) => {
    if (prepared.has(hotel)) return;
    prepared.add(hotel);
    const base = sessionFor(hotel, "").gamedataUrl;
    const list = base ? await fetch(`${base}/gamedata/hashes2`).then((response) => response.json()).catch(() => null) : null;
    if (!list) prepared.delete(hotel);
    for (const entry of list?.hashes ?? []) fetch(`${entry.url}/${entry.hash}`).catch(() => {});
  };

  const builtMajor = String(oc.release.config?.habbo ?? "").split("_")[0];
  const mirror = () => {
    const address = [source(), defaultSource()].find((each) => each.includes("{hotel}"));
    return address ? address.slice(0, address.indexOf("{hotel}")).replace(/\/$/, "") : null;
  };
  let versionsLoaded = null;
  let versionsFrom = null;
  const loadVersions = () =>
    fetch(`${mirror()}/versions.json`, { cache: "no-store", signal: AbortSignal.timeout(WAIT) })
      .then((response) => (response.ok ? response.json() : null))
      .then(knownVersions)
      .catch(() => null);
  const versions = () => {
    if (versionsFrom !== mirror()) {
      versionsFrom = mirror();
      versionsLoaded = versionsFrom ? loadVersions() : Promise.resolve(null);
    }
    return versionsLoaded;
  };
  const shipped = () => [...new Set([builtMajor, ...(oc.release.config?.protocols ?? []).map(String)])].filter(Boolean);
  const targetOf = (hotel, wanted, known) => target(hotel, wanted, known, { major: builtMajor, shipped: shipped() });
  const useVersion = async (hotel, wanted) => {
    const { major, built } = targetOf(hotel, typeof wanted == "string" ? wanted : "auto", await versions());
    if (!major || major === builtMajor) return;
    const address = built ? new URL(`protocols/${major}.json`, oc.release.script) : `${mirror()}/protocols/${major}.json`;
    try {
      const response = await fetch(address, { signal: AbortSignal.timeout(WAIT) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      oc.useProtocol(await response.json(), `protocols/${major}.json`);
    } catch (error) {
      console.warn(`openclient: the protocol of ${major} could not be used, so the built-in one is used`, error);
    }
  };

  const preferred = () => order(navigator.language, saved().hotel);

  const styles = () => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `${here}start.css`;
    document.head.append(link);
    return link;
  };

  const markup = () => `
    <div class="oc-stage">
      <section class="oc-about" aria-labelledby="oc-title">
        <p class="oc-brand">${MARK}<span class="oc-wordmark">openclient</span></p>
        <h1 class="oc-title" id="oc-title">Play Habbo your way.</h1>
        <dl class="oc-facts">
          <dt>Release</dt><dd id="oc-release"></dd>
          <dt>Habbo</dt><dd id="oc-live">Checking</dd>
          <dt>Game</dt><dd id="oc-ready">Getting ready</dd>
          <dt>Source</dt><dd><a href="${SOURCE}" target="_blank" rel="noopener">github.com/habbolab/openclient</a></dd>
        </dl>
      </section>
      <section class="oc-window" aria-labelledby="oc-login">
        <h2 class="oc-window-head" id="oc-login">Log in</h2>
        <div class="oc-window-body">
          <form class="oc-form" novalidate>
            <div class="oc-field">
              <div class="oc-field-head">
                <label class="oc-label" for="oc-ticket">Ticket</label>
                <span class="oc-status" id="oc-status" role="status" aria-live="polite" data-state="empty"></span>
              </div>
              <input class="oc-input" id="oc-ticket" name="ticket" autocomplete="off" spellcheck="false" placeholder="Paste your ticket" aria-describedby="oc-status">
            </div>
            <div class="oc-field">
              <span class="oc-label" id="oc-version-label">Version</span>
              <div class="oc-row">
                <button class="oc-input oc-version" type="button" id="oc-version" aria-labelledby="oc-version-label oc-version" aria-haspopup="dialog" aria-expanded="false" popovertarget="oc-versions"></button>
                <button class="oc-button oc-play" type="submit" disabled>Play</button>
              </div>
              <div class="oc-versions" id="oc-versions" popover role="dialog" aria-labelledby="oc-version-label">
                <div class="oc-versions-track" role="radiogroup" aria-labelledby="oc-version-label"></div>
                <button class="oc-versions-turn oc-versions-turn--back" type="button" tabindex="-1" aria-label="Newer versions" hidden></button>
                <button class="oc-versions-turn" type="button" tabindex="-1" aria-label="Older versions" hidden></button>
              </div>
            </div>
          </form>
          <details class="oc-more">
            <summary>How do I get a ticket?</summary>
            <p class="oc-help">Log in on the Habbo site, open the hotel and copy your login ticket. Paste it here and press Play. A ticket works once and only for a few minutes, so copy a new one each time.</p>
          </details>
          <div class="oc-more">
            <button class="oc-open" type="button" id="oc-extensions" disabled>Extensions</button>
          </div>
          <div class="oc-more">
            <button class="oc-open" type="button" id="oc-settings">Settings</button>
          </div>
        </div>
      </section>
      <section class="oc-window oc-panel" id="oc-panel" aria-labelledby="oc-panel-head" hidden>
        <h2 class="oc-window-head" id="oc-panel-head">Settings<button class="oc-close" type="button" aria-label="Close"></button></h2>
        <div class="oc-window-body">
          <div class="oc-settings">
            <div class="oc-field">
              <label class="oc-label" for="oc-source">Gamedata</label>
              <div class="oc-row oc-row--fit">
                <input class="oc-input" id="oc-source" name="source" autocomplete="off" spellcheck="false">
                <button class="oc-button oc-button--quiet" type="button" id="oc-reset">Default</button>
              </div>
            </div>
            <div class="oc-field">
              <label class="oc-label" for="oc-host">Hotel host</label>
              <div class="oc-row oc-row--fit">
                <input class="oc-input" id="oc-host" name="host" autocomplete="off" spellcheck="false">
                <button class="oc-button oc-button--quiet" type="button" id="oc-host-reset">Default</button>
              </div>
            </div>
            <div class="oc-data">
              <div class="oc-data-actions">
                <button class="oc-button oc-button--quiet" type="button" id="oc-clear-cache">Clear cache</button>
                <button class="oc-button oc-button--quiet oc-button--danger" type="button" id="oc-clear-storage">Clear storage</button>
              </div>
              <p class="oc-note">Clearing storage also removes your extensions and their data.</p>
            </div>
          </div>
        </div>
      </section>
      <footer class="oc-foot">Not affiliated with Habbo or Sulake.</footer>
    </div>`;

  const MESSAGES = {
    empty: "",
    ready: "",
    invalid: "Not a ticket",
    failed: "Did not work, get a new one",
  };

  const GAP = 8;
  const KINDS = { public: "Public", beta: "Beta" };
  const versionPicker = (root, chosen) => {
    const [button, panel] = [root.querySelector("#oc-version"), root.querySelector("#oc-versions")];
    const track = panel.querySelector(".oc-versions-track");
    const [back, forth] = panel.querySelectorAll(".oc-versions-turn");
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    let choices = [];
    let value = chosen ?? "auto";
    const face = ({ major, kind }) => `<b>${major || "?"}</b>${KINDS[kind] ? `<i data-kind="${kind}">${KINDS[kind]}</i>` : ""}`;
    const turns = () => {
      back.hidden = track.scrollLeft < 1;
      forth.hidden = track.scrollLeft + track.clientWidth > track.scrollWidth - 1;
    };
    const place = () => {
      const [at, form] = [button.getBoundingClientRect(), button.form.getBoundingClientRect()];
      const below = at.bottom + GAP + panel.offsetHeight <= innerHeight;
      panel.style.left = `${form.left}px`;
      panel.style.width = `${form.width}px`;
      panel.style.top = `${below ? at.bottom + GAP : Math.max(GAP, at.top - GAP - panel.offsetHeight)}px`;
    };
    const moved = new ResizeObserver(place);
    const show = (next) => {
      choices = next;
      const current = choices.find((choice) => choice.value === value) ?? choices.find((choice) => `built:${choice.major}` === value) ?? choices[0];
      button.innerHTML = face(current);
      track.innerHTML = choices
        .map((choice) => `<label class="oc-pick" data-kind="${choice.kind}"><input type="radio" name="version" value="${choice.value}"${choice === current ? " checked" : ""}>${face(choice)}</label>`)
        .join("");
      if (panel.matches(":popover-open")) turns();
    };
    track.addEventListener("change", (event) => {
      value = event.target.value;
      button.innerHTML = face(choices.find((choice) => choice.value === value));
      event.target.parentElement.scrollIntoView({ behavior, block: "nearest", inline: "center" });
    });
    track.addEventListener("click", (event) => {
      if (event.detail && event.target.checked) panel.hidePopover();
    });
    track.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      panel.hidePopover();
    });
    track.addEventListener("scroll", turns, { passive: true });
    track.addEventListener("wheel", (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || track.scrollWidth <= track.clientWidth) return;
      event.preventDefault();
      track.scrollLeft += event.deltaY;
    }, { passive: false });
    for (const [turn, way] of [[back, -1], [forth, 1]]) turn.addEventListener("click", () => track.scrollBy({ left: way * track.clientWidth * 0.7, behavior }));
    panel.addEventListener("toggle", (event) => {
      const open = event.newState === "open";
      button.setAttribute("aria-expanded", String(open));
      if (!open) {
        moved.disconnect();
        root.removeEventListener("scroll", place);
        return;
      }
      moved.observe(root);
      moved.observe(button.closest(".oc-stage"));
      root.addEventListener("scroll", place, { passive: true });
      place();
      const picked = track.querySelector(":checked");
      picked.focus({ preventScroll: true });
      picked.parentElement.scrollIntoView({ behavior: "instant", block: "nearest", inline: "nearest" });
      turns();
    });
    return {
      show,
      get value() {
        return choices.some((choice) => choice.value === value) ? value : track.querySelector(":checked").value;
      },
    };
  };

  const ask = (failed, booted) =>
    new Promise((done) => {
      const link = styles();
      const root = document.createElement("div");
      root.className = "oc-start";
      root.innerHTML = markup();
      document.body.append(root);
      const $ = (selector) => root.querySelector(selector);
      const ticket = $("#oc-ticket");
      const status = $("#oc-status");
      const field = $("#oc-source");
      const button = $(".oc-play");
      const show = (state) => {
        status.dataset.state = state;
        status.textContent = MESSAGES[state];
      };
      show(failed ? "failed" : "empty");
      const extensions = $("#oc-extensions");
      const loading = () => {
        $("#oc-ready").textContent = oc.loading.text;
        extensions.disabled = !oc.waiting;
      };
      const unwatch = oc.loading.watch(loading);
      loading();
      extensions.addEventListener("click", () => oc.settings());
      const panel = $("#oc-panel");
      const place = (x, y) => {
        panel.style.left = `${Math.min(Math.max(0, x), innerWidth - 80)}px`;
        panel.style.top = `${Math.min(Math.max(0, y), innerHeight - 40)}px`;
      };
      $("#oc-settings").addEventListener("click", () => {
        if (panel.hidden && !panel.style.left) place((innerWidth - 380) / 2, Math.max(16, innerHeight / 2 - 200));
        panel.hidden = !panel.hidden;
      });
      panel.querySelector(".oc-close").addEventListener("click", () => (panel.hidden = true));
      const head = panel.querySelector(".oc-window-head");
      head.addEventListener("pointerdown", (event) => {
        if (event.target !== head) return;
        const from = [event.clientX - panel.offsetLeft, event.clientY - panel.offsetTop];
        const move = (next) => place(next.clientX - from[0], next.clientY - from[1]);
        head.setPointerCapture(event.pointerId);
        head.addEventListener("pointermove", move);
        head.addEventListener("pointerup", () => head.removeEventListener("pointermove", move), { once: true });
      });
      field.value = source();
      const hostField = $("#oc-host");
      hostField.value = host();
      $("#oc-release").textContent = `${oc.release.name ?? ""}${builtMajor ? ` on ${builtMajor}` : ""}`;
      const picker = versionPicker(root, saved().version);
      const showVersions = (known) =>
        picker.show(versionChoices(parse(ticket.value)?.hotel ?? preferred()[0] ?? "com", known, { major: builtMajor, shipped: shipped() }));
      showVersions(null);
      versions().then((known) => {
        showVersions(known);
        const hotels = known?.hotels ?? {};
        const parts = [hotels.com && `public ${hotels.com}`, hotels.sandbox && `sandbox ${hotels.sandbox}`].filter(Boolean);
        $("#oc-live").textContent = parts.length ? parts.join(", ") : "Not known";
      });
      $("#oc-reset").addEventListener("click", () => (field.value = defaultSource()));
      $("#oc-host-reset").addEventListener("click", () => (hostField.value = HOST));
      $("#oc-clear-cache").addEventListener("click", () => clearCache().then(() => location.reload()));
      $("#oc-clear-storage").addEventListener("click", () => clearStorage().then(() => location.reload()));
      const check = () => {
        const value = ticket.value.trim();
        const found = parse(value);
        ticket.setAttribute("aria-invalid", value && !found ? "true" : "false");
        show(!value ? "empty" : found ? "ready" : "invalid");
        button.disabled = !found;
        if (found?.hotel && found.hotel !== booted.hotel) prepare(found.hotel);
        return Boolean(found);
      };
      ticket.addEventListener("input", () => {
        check();
        versions().then(showVersions);
      });
      ticket.focus();
      $(".oc-form").addEventListener("submit", (event) => {
        event.preventDefault();
        if (!check()) return ticket.focus();
        const chosen = field.value.trim();
        const chosenHost = hostField.value.trim().replace(/^\w+:\/\//, "").replace(/\/+$/, "");
        save({
          source: chosen && chosen !== defaultSource() ? chosen : undefined,
          version: picker.value === "auto" ? undefined : picker.value,
          host: chosenHost && chosenHost !== HOST ? chosenHost : undefined,
        });
        unwatch();
        root.remove();
        link.remove();
        done(parse(ticket.value));
      });
    });

  const start = async (ticket, hotels, version = saved().version) => {
    if (ticket) write(sessionStorage, TRYING, { ticket, hotels });
    await useVersion(hotels[0], version);
    globalThis.__GAME_SESSION__ = sessionFor(hotels[0], ticket);
  };

  if (embed) {
    const style = document.createElement("style");
    style.textContent = "html, body, #app { background: transparent !important; }";
    document.head.append(style);
    oc.ready(async () => {
      if (globalThis.__GAME_SESSION__) return;
      await start("", [HOTELS.includes(query.get("hotel")) ? query.get("hotel") : "com"], "auto");
      oc.texts();
    });
    return;
  }
  const launch = globalThis.openclientLaunch;
  if (launch?.session) {
    oc.onMessage("AuthenticationOK", () => launch.report?.("in"));
    oc.onMessage("DisconnectReason", () => launch.report?.("out"));
    oc.ready(async () => {
      await useVersion(launch.hotel, launch.version);
      const { gamedataUrl } = sessionFor(launch.hotel, "");
      globalThis.__GAME_SESSION__ = { ...(gamedataUrl ? { gamedataUrl } : {}), ...launch.session };
    });
    return;
  }
  const choices = () => JSON.stringify([saved().source, saved().version, saved().host]);
  const play = (given, booted) => {
    const hotels = given.hotel ? [given.hotel] : preferred();
    if (hotels[0] === booted.hotel && choices() === booted.choices) {
      write(sessionStorage, TRYING, { ticket: given.ticket, hotels });
      oc.login(given.ticket);
    } else {
      write(sessionStorage, TRYING, { ticket: given.ticket, hotels, next: true });
      location.reload();
    }
  };

  oc.onMessage("AuthenticationOK", () => {
    const trying = read(sessionStorage, TRYING);
    if (Array.isArray(trying?.hotels)) save({ hotel: trying.hotels[0] });
    write(sessionStorage, TRYING, null);
  });
  oc.onMessage("DisconnectReason", () => {
    const trying = read(sessionStorage, TRYING);
    if (!Array.isArray(trying?.hotels)) return;
    const rest = trying.hotels.slice(1);
    write(sessionStorage, TRYING, rest.length ? { ...trying, hotels: rest, next: true } : { failed: true });
    location.reload();
  });

  oc.ready(async () => {
    if (globalThis.__GAME_SESSION__) return;
    const trying = read(sessionStorage, TRYING);
    if (trying?.next && trying.ticket && trying.hotels?.length) return start(trying.ticket, trying.hotels);
    const found = await fetch(new URL("session-config.json", oc.release.script).href, { cache: "no-store" }).catch(() => null);
    if (found?.ok) return;
    write(sessionStorage, TRYING, null);
    const booted = { hotel: preferred()[0], choices: choices() };
    ask(trying?.failed === true, booted).then((given) => play(given, booted));
    await start("", [booted.hotel]);
  });
})();

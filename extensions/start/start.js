(() => {
  const HOTELS = ["com", "nl", "de", "fr", "it", "es", "fi", "com.br", "com.tr"];
  const LANGUAGES = { nl: "nl", de: "de", fr: "fr", it: "it", es: "es", fi: "fi", pt: "com.br", tr: "com.tr" };
  const TICKET = /^(?:hh([a-z]{2})\.)?([0-9a-z-]{16,120}\.v\d+)(?:\..*)?$/i;
  const SERVERS = { us: "com", br: "com.br", tr: "com.tr" };
  const parse = (text) => {
    const found = TICKET.exec(text.trim());
    if (!found) return null;
    const code = found[1]?.toLowerCase();
    const hotel = code ? SERVERS[code] ?? code : null;
    return { ticket: found[2], hotel: HOTELS.includes(hotel) ? hotel : null };
  };
  const KEY = "openclient.start";
  const TRYING = "openclient.start.trying";
  const WAIT = 8000;
  const SOURCE = "https://github.com/habbolab/openclient";
  const HOST = "game-{hotel}.habbo.com:30001";
  const MARK = `<svg class="oc-mark" viewBox="0 0 56 64" aria-hidden="true"><g stroke-width="2.5" stroke-linejoin="round"><path d="M28 6 52 18 28 30 4 18Z" class="oc-mark-top"/><path d="M4 18 28 30v28L4 46Z" class="oc-mark-left"/><path d="M52 18 28 30v28l24-12Z" class="oc-mark-right"/></g></svg>`;
  const here = oc.base();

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
    await forget("openclient-assets");
    if (globalThis.caches) for (const name of await caches.keys()) await caches.delete(name);
  };
  const clearStorage = async () => {
    localStorage.clear();
    sessionStorage.clear();
    await forget("openclient");
  };

  const session = (hotel, ticket) => {
    const code = hotel.split(".").at(-1);
    const game = code === "com" ? "us" : code;
    const gamedata = source() ? source().replace("{hotel}", code) : "";
    return {
      server: `hh${game}`,
      ticket,
      websocketUrl: `wss://${host().replace("{hotel}", game)}/websocket`,
      websiteUrl: `https://www.habbo.${hotel}`,
      ...(gamedata ? { gamedataUrl: gamedata } : {}),
    };
  };

  const warm = (() => {
    const asked = new Map();
    let shown = () => {};
    let planned = 0;
    let loaded = 0;
    let busy = 0;
    let failed = false;
    const report = () => {
      const total = asked.size + planned;
      shown(failed ? "Loads when you press Play" : busy || loaded < total ? `Getting ready, ${total ? Math.round((loaded / total) * 100) : 0}%` : "Ready to play");
    };
    const get = (address) => {
      if (!asked.has(address)) {
        asked.set(address, fetch(address).then((response) => {
          if (!response.ok) throw new Error(response.status);
          return response;
        }).catch(() => {
          failed = true;
        }).finally(() => {
          loaded++;
          report();
        }));
      }
      return asked.get(address);
    };
    const step = async (work) => {
      busy++;
      try {
        await work();
      } finally {
        busy--;
        report();
      }
    };
    const gamedata = (hotel) =>
      step(async () => {
        const base = session(hotel, "").gamedataUrl;
        if (!base) return;
        const response = await get(`${base}/gamedata/hashes2`);
        const list = await response?.clone().json().catch(() => null);
        await Promise.all((list?.hashes ?? []).map((entry) => get(`${entry.url}/${entry.hash}`)));
      });
    const bundles = () =>
      step(async () => {
        const names = oc.release.config?.bundles ?? [];
        planned = names.length;
        for (const name of names) {
          planned--;
          await get(new URL(`bundles/${name}`, oc.release.script).href);
        }
      });
    return {
      start(hotel, show) {
        shown = show;
        step(() => gamedata(hotel).then(bundles));
      },
      hotel: gamedata,
    };
  })();

  const builtMajor = String(oc.release.config?.habbo ?? "").split("_")[0];
  const mirror = () => {
    const address = source();
    return address.includes("{hotel}") ? address.slice(0, address.indexOf("{hotel}")).replace(/\/$/, "") : null;
  };
  let versionsLoaded = null;
  let versionsFrom = null;
  const releases = (list) => list.filter((major) => /^\d+$/.test(major));
  const loadVersions = () =>
    fetch(`${mirror()}/versions.json`, { cache: "no-store", signal: AbortSignal.timeout(WAIT) })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => (data && typeof data == "object" ? {
        hotels: Object.fromEntries(Object.entries(data.hotels && typeof data.hotels == "object" ? data.hotels : {}).map(([hotel, major]) => [hotel, String(major)]).filter(([, major]) => releases([major]).length)),
        protocols: releases(Array.isArray(data.protocols) ? data.protocols.map(String) : []),
      } : null))
      .catch(() => null);
  const versions = () => {
    if (versionsFrom !== mirror()) {
      versionsFrom = mirror();
      versionsLoaded = versionsFrom ? loadVersions() : Promise.resolve(null);
    }
    return versionsLoaded;
  };
  const shipped = () => [...new Set([builtMajor, ...(oc.release.config?.protocols ?? []).map(String)])].filter(Boolean);
  const target = (hotel, wanted, known) => {
    if (wanted?.startsWith("built:")) {
      const major = wanted.slice("built:".length);
      return { major: shipped().includes(major) ? major : builtMajor, built: true };
    }
    const hotels = known?.hotels ?? {};
    const major = String((wanted === "beta" ? hotels.sandbox : wanted && wanted !== "auto" ? wanted : hotels[hotel.split(".").at(-1)]) ?? "");
    if ((known?.protocols ?? []).map(String).includes(major)) return { major };
    return { major: shipped().includes(major) ? major : builtMajor, built: true };
  };
  const useVersion = async (hotel, wanted) => {
    const { major, built } = target(hotel, typeof wanted == "string" ? wanted : "auto", await versions());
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

  const order = () => {
    const language = LANGUAGES[(navigator.language ?? "").slice(0, 2).toLowerCase()];
    return [...new Set([saved().hotel, language, ...HOTELS].filter((hotel) => HOTELS.includes(hotel)))];
  };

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
        <p class="oc-lead">The official client made readable, with extensions that can change any window and any packet.</p>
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
              <label class="oc-label" for="oc-version">Version</label>
              <div class="oc-row">
                <span class="oc-select">
                  <select class="oc-input" id="oc-version" name="version">
                    <option value="auto">Latest public</option>
                  </select>
                </span>
                <button class="oc-button oc-play" type="submit" disabled>Play</button>
              </div>
            </div>
          </form>
          <details class="oc-more">
            <summary>How do I get a ticket?</summary>
            <p class="oc-help">Log in on the Habbo site, open the hotel and copy your login ticket. Paste it here and press Play. A ticket works once and only for a few minutes, so copy a new one each time.</p>
          </details>
          <details class="oc-more">
            <summary>Settings</summary>
            <div class="oc-more-body">
              <label class="oc-label" for="oc-source">Gamedata address, {hotel} becomes the hotel</label>
              <div class="oc-row oc-row--fit">
                <input class="oc-input" id="oc-source" name="source" autocomplete="off" spellcheck="false">
                <button class="oc-button" type="button" id="oc-reset">Default</button>
              </div>
              <label class="oc-label" for="oc-host">Hotel host, {hotel} becomes the hotel</label>
              <div class="oc-row oc-row--fit">
                <input class="oc-input" id="oc-host" name="host" autocomplete="off" spellcheck="false">
                <button class="oc-button" type="button" id="oc-host-reset">Default</button>
              </div>
              <div class="oc-row oc-row--buttons">
                <button class="oc-button" type="button" id="oc-clear-cache">Clear cache</button>
                <button class="oc-button" type="button" id="oc-clear-storage">Clear storage</button>
              </div>
              <p class="oc-note">Clearing storage also removes your extensions and their data.</p>
            </div>
          </details>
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

  const ask = (failed) =>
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
      field.value = source();
      const hostField = $("#oc-host");
      hostField.value = host();
      $("#oc-release").textContent = `${oc.release.name ?? ""}${builtMajor ? ` on ${builtMajor}` : ""}`;
      const picker = $("#oc-version");
      const latest = (known) => {
        const hotel = parse(ticket.value)?.hotel ?? order()[0] ?? "com";
        picker.options[0].text = `Latest public (${target(hotel, "auto", known).major})`;
      };
      const group = (label, majors, value) => {
        const list = document.createElement("optgroup");
        list.label = label;
        for (const major of majors.sort((a, b) => b - a)) list.append(new Option(major, value(major)));
        picker.append(list);
      };
      versions().then((known) => {
        latest(known);
        const hotels = known?.hotels ?? {};
        const parts = [hotels.com && `public ${hotels.com}`, hotels.sandbox && `sandbox ${hotels.sandbox}`].filter(Boolean);
        $("#oc-live").textContent = parts.length ? parts.join(", ") : "Not known";
        if (hotels.sandbox) picker.add(new Option(`Latest beta (${target("sandbox", "beta", known).major})`, "beta"));
        if (known?.protocols?.length) group("Online", known.protocols.map(String), (major) => major);
        group("Built in", shipped(), (major) => `built:${major}`);
        picker.value = [...picker.options].some((option) => option.value === saved().version) ? saved().version : "auto";
      });
      warm.start(order()[0], (text) => ($("#oc-ready").textContent = text));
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
        if (found?.hotel) warm.hotel(found.hotel);
        return Boolean(found);
      };
      ticket.addEventListener("input", () => {
        check();
        versions().then(latest);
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
        root.remove();
        link.remove();
        done(parse(ticket.value));
      });
    });

  const start = async (ticket, hotels) => {
    write(sessionStorage, TRYING, { ticket, hotels });
    await useVersion(hotels[0], saved().version);
    globalThis.__GAME_SESSION__ = session(hotels[0], ticket);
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
    const given = await ask(trying?.failed === true);
    await start(given.ticket, given.hotel ? [given.hotel] : order());
  });
})();

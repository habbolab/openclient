// patch 075-asset-cache
var ocAssetCache = (() => {
  const FOREVER = [/\/gordon\/[^/]*\d[^/]*\//, /\/dcr\/hof_furni\/\d+\//, /\/gamedata\/[a-z_]+\/[0-9a-f]{32,}$/];
  const A_WHILE = [/\/c_images\//];
  const WHILE = 14 * 24 * 3600 * 1000;
  const STORE = "assets";
  const INDEX = "index";
  const BUDGET = 512 * 1024 * 1024;
  const TOUCH = 3600 * 1000;
  const RELEASE = `${__OC_RELEASE__}.${__OC_BUILT_AT__}`;
  const BUNDLES = new URL("./bundles/", __ocScriptUrl || location.href).href;
  const PRUNE_AFTER_MS = 10000;
  const RETRY_OPEN_MS = 60000;
  const REVOKE_MS = 60000;
  const REVOKE_SHOWN_MS = 600000;
  let database = null;
  let retryAt = 0;
  let warned = false;
  let total = null;
  let pruning = null;
  const connect = () =>
    new Promise((done, failed) => {
      let blocked = false;
      const request = indexedDB.open("openclient-assets", 2);
      request.onupgradeneeded = (event) => {
        const db = request.result;
        if (event.oldVersion < 1) db.createObjectStore(STORE);
        else request.transaction.objectStore(STORE).clear();
        db.createObjectStore(INDEX);
      };
      request.onblocked = () => {
        blocked = true;
        failed(new Error("blocked by another tab"));
      };
      request.onsuccess = () => {
        if (blocked) return request.result.close();
        request.result.onversionchange = () => request.result.close();
        done(request.result);
        setTimeout(() => prune(), PRUNE_AFTER_MS);
      };
      request.onerror = () => failed(request.error);
    }).catch((error) => {
      if (!warned) console.warn("oc: the asset cache is off for now", error);
      warned = true;
      retryAt = Date.now() + RETRY_OPEN_MS;
      database = null;
      return null;
    });
  const open = () => (Date.now() < retryAt ? Promise.resolve(null) : (database ??= connect()));
  const committed = (change) =>
    new Promise((done, failed) => {
      change.oncomplete = done;
      change.onerror = change.onabort = () => failed(change.error);
    });
  const settle = (request) =>
    new Promise((done, failed) => {
      request.onsuccess = () => done(request.result);
      request.onerror = () => failed(request.error);
    });
  const budget = async () => {
    const quota = await globalThis.navigator?.storage?.estimate?.().then(
      (estimate) => estimate.quota,
      () => 0,
    );
    return quota ? Math.min(BUDGET, quota / 2) : BUDGET;
  };
  const bundle = (url) => url.href.startsWith(BUNDLES) && url.pathname.endsWith(".hab");
  const keyOf = (address) => {
    try {
      const url = new URL(address, location.href);
      if (bundle(url)) url.hash = RELEASE;
      return url.href;
    } catch {
      return null;
    }
  };
  const lasting = (key) => {
    let url;
    try {
      url = new URL(key);
    } catch {
      return 0;
    }
    if (!/^https?:$/.test(url.protocol) || url.search) return 0;
    if (bundle(url)) return url.hash === `#${RELEASE}` ? Infinity : 0;
    if (url.hash && /\/bundles\/[^/]+\.hab$/.test(url.pathname)) return Infinity;
    if (FOREVER.some((pattern) => pattern.test(url.pathname))) return Infinity;
    if (A_WHILE.some((pattern) => pattern.test(url.pathname))) return WHILE;
    return 0;
  };
  const prune = (limit) =>
    (pruning ??= (async () => {
      const db = await open();
      if (!db) return;
      const look = db.transaction([STORE, INDEX]);
      const index = look.objectStore(INDEX);
      const [keys, notes, stored] = await Promise.all([
        settle(index.getAllKeys()),
        settle(index.getAll()),
        settle(look.objectStore(STORE).getAllKeys()),
      ]);
      const now = Date.now();
      const kept = [];
      const gone = [];
      keys.forEach((key, at) => {
        const keep = lasting(key);
        if (!keep || now - notes[at].time >= keep) gone.push(key);
        else kept.push({ key, ...notes[at] });
      });
      const assets = new Set(stored);
      for (const key of keys) assets.delete(key);
      gone.push(...assets);
      kept.sort((a, b) => a.used - b.used);
      let size = kept.reduce((sum, note) => sum + note.size, 0);
      const most = limit ?? (await budget());
      while (size > most && kept.length) {
        const note = kept.shift();
        size -= note.size;
        gone.push(note.key);
      }
      if (gone.length) {
        const change = db.transaction([STORE, INDEX], "readwrite");
        for (const key of gone) {
          change.objectStore(STORE).delete(key);
          change.objectStore(INDEX).delete(key);
        }
        await committed(change);
      }
      total = size;
    })()
      .catch(() => {})
      .finally(() => (pruning = null)));
  const read = async (key) => {
    const db = await open();
    if (!db) return null;
    try {
      const look = db.transaction([STORE, INDEX]);
      const [entry, note] = await Promise.all([
        settle(look.objectStore(STORE).get(key)),
        settle(look.objectStore(INDEX).get(key)),
      ]);
      if (entry && note && Date.now() - note.used > TOUCH)
        db.transaction(INDEX, "readwrite")
          .objectStore(INDEX)
          .put({ ...note, used: Date.now() }, key);
      return entry && note ? entry : null;
    } catch {
      return null;
    }
  };
  const write = async (key, value) => {
    const db = await open();
    if (!db) return;
    try {
      const change = db.transaction([STORE, INDEX], "readwrite");
      const size = value.body.byteLength;
      const done = committed(change);
      const before = settle(change.objectStore(INDEX).get(key));
      change.objectStore(STORE).put(value, key);
      change.objectStore(INDEX).put({ size, time: value.time, used: value.time }, key);
      const [old] = await Promise.all([before, done]);
      if (total !== null) total += size - (old?.size ?? 0);
      if (total !== null && total > (await budget())) prune();
    } catch {}
  };
  const fresh = (entry, keep) => entry && (keep === Infinity || Date.now() - entry.time < keep);

  const pending = new Map();
  const load = async (key, address, keep, init, next) => {
    const entry = await read(key);
    if (fresh(entry, keep)) return entry;
    const response = await next(address, init);
    if (!response.ok) return response;
    const loaded = {
      body: await response.arrayBuffer(),
      type: response.headers.get("content-type") ?? "",
      time: Date.now(),
    };
    if (!loaded.type.includes("text/html")) write(key, loaded);
    return loaded;
  };
  const until = (work, signal) =>
    !signal
      ? work
      : new Promise((done, failed) => {
          const stop = () => failed(signal.reason);
          signal.addEventListener("abort", stop, { once: true });
          work.then(done, failed).finally(() => signal.removeEventListener("abort", stop));
        });
  ocFetch.add("cache", async (input, init, next) => {
    const byAddress = typeof input == "string" || input instanceof URL;
    const key =
      byAddress && (!init?.method || init.method === "GET") && !init?.signal?.aborted ? keyOf(String(input)) : null;
    const keep = key ? lasting(key) : 0;
    if (!keep) return next(input, init);
    const { signal, ...shared } = init ?? {};
    if (!pending.has(key))
      pending.set(
        key,
        load(key, new URL(String(input), location.href).href, keep, shared, next).finally(() => pending.delete(key)),
      );
    const result = await until(pending.get(key), signal);
    if (result instanceof Response) return result.clone();
    return new Response(result.body, { status: 200, headers: { "content-type": result.type } });
  });

  return {
    prune,
    async url(address, image) {
      const key = keyOf(address);
      if (!key || !lasting(key)) return address;
      try {
        const response = await globalThis.fetch(address, { mode: "cors" });
        if (!response.ok) return address;
        const link = URL.createObjectURL(await response.blob());
        const revoke = () => URL.revokeObjectURL(link);
        const timer = setTimeout(revoke, image ? REVOKE_SHOWN_MS : REVOKE_MS);
        for (const type of ["load", "error"])
          image?.addEventListener?.(type, () => (clearTimeout(timer), revoke()), { once: true });
        return link;
      } catch {
        return address;
      }
    },
  };
})();
// end patch 075-asset-cache

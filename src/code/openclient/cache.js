// patch 075-asset-cache
var ocAssetCache = (() => {
  const FOREVER = [/\/gordon\/[^/]*\d[^/]*\//, /\/dcr\/hof_furni\/\d+\//, /\/gamedata\/[a-z_]+\/[0-9a-f]{32,}$/];
  const A_WHILE = [/\/c_images\//];
  const WHILE = 14 * 24 * 3600 * 1000;
  const STORE = "assets";
  let database = null;
  const open = () =>
    (database ??= new Promise((done, failed) => {
      const request = indexedDB.open("openclient-assets", 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => done(request.result);
      request.onerror = () => failed(request.error);
    }).catch(() => null));
  const lasting = (address) => {
    let url;
    try {
      url = new URL(address, location.href);
    } catch {
      return 0;
    }
    if (!/^https?:$/.test(url.protocol) || url.search) return 0;
    if (FOREVER.some((pattern) => pattern.test(url.pathname))) return Infinity;
    if (A_WHILE.some((pattern) => pattern.test(url.pathname))) return WHILE;
    return 0;
  };
  const read = async (key) => {
    const db = await open();
    if (!db) return null;
    return new Promise((done) => {
      try {
        const request = db.transaction(STORE).objectStore(STORE).get(key);
        request.onsuccess = () => done(request.result ?? null);
        request.onerror = () => done(null);
      } catch {
        done(null);
      }
    });
  };
  const write = async (key, value) => {
    const db = await open();
    if (!db) return;
    try {
      db.transaction(STORE, "readwrite").objectStore(STORE).put(value, key);
    } catch {}
  };
  const fresh = (entry, keep) => entry && (keep === Infinity || Date.now() - entry.time < keep);

  const plain = globalThis.fetch.bind(globalThis);
  const pending = new Map();
  const load = async (key, keep, init) => {
    const entry = await read(key);
    if (fresh(entry, keep)) return entry;
    const response = await plain(key, init);
    if (!response.ok) return response;
    const loaded = { body: await response.arrayBuffer(), type: response.headers.get("content-type") ?? "", time: Date.now() };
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
  globalThis.fetch = async (input, init) => {
    const byAddress = typeof input == "string" || input instanceof URL;
    const keep = byAddress && (!init?.method || init.method === "GET") && !init?.signal?.aborted ? lasting(String(input)) : 0;
    if (!keep) return plain(input, init);
    const key = new URL(String(input), location.href).href;
    const { signal, ...shared } = init ?? {};
    if (!pending.has(key)) pending.set(key, load(key, keep, shared).finally(() => pending.delete(key)));
    const result = await until(pending.get(key), signal);
    if (result instanceof Response) return result.clone();
    return new Response(result.body, { status: 200, headers: { "content-type": result.type } });
  };

  return {
    async url(address) {
      const keep = lasting(address);
      if (!keep) return address;
      try {
        const response = await globalThis.fetch(address, { mode: "cors" });
        if (!response.ok) return address;
        const link = URL.createObjectURL(await response.blob());
        setTimeout(() => URL.revokeObjectURL(link), 60000);
        return link;
      } catch {
        return address;
      }
    },
  };
})();
// end patch 075-asset-cache

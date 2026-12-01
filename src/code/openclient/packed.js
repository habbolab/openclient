// patch 067-packed
var ocPacked = (() => {
  if (!__OC_PACKED__) return null;
  const base = new URL("./", __ocScriptUrl).href;
  const files = new Map();
  const waiting = new Map();
  const loading = new Map();
  globalThis.__ocFile = (path, data) => {
    files.set(path, data);
    waiting.get(path)?.();
    waiting.delete(path);
  };
  const load = (path) => {
    if (files.has(path)) return Promise.resolve(true);
    if (!loading.has(path))
      loading.set(path, new Promise((done) => {
        const tag = document.createElement("script");
        waiting.set(path, () => done(true));
        tag.onerror = () => {
          waiting.delete(path);
          loading.delete(path);
          done(false);
        };
        tag.src = `${base}${path}.js`;
        document.head.append(tag);
      }));
    return loading.get(path);
  };
  const TYPES = { json: "application/json", js: "text/javascript", xml: "text/xml", txt: "text/plain", png: "image/png" };
  const plain = globalThis.fetch.bind(globalThis);
  globalThis.fetch = async (input, init) => {
    if (typeof input == "string" && input.startsWith("//") && !/^https?:$/.test(location.protocol)) input = `https:${input}`;
    const address = new URL(typeof input == "string" || input instanceof URL ? String(input) : input.url, base).href;
    if (!address.startsWith(base)) return plain(input, init);
    const path = decodeURIComponent(address.slice(base.length).split(/[?#]/)[0]);
    if (!(await load(path))) return new Response(null, { status: 404 });
    const data = files.get(path);
    const bytes = typeof data == "string" ? Uint8Array.from(atob(data), (c) => c.charCodeAt(0)) : new TextEncoder().encode(JSON.stringify(data));
    return new Response(bytes, { status: 200, headers: { "content-type": TYPES[path.split(".").pop()] ?? "application/octet-stream" } });
  };
  return { base };
})();
// end patch 067-packed

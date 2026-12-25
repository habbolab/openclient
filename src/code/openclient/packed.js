// patch 080-one-fetch-chain
var ocFetch = (() => {
  const STAGES = Object.freeze(["assets", "pages", "cache", "progress", "packed"]);
  const network = globalThis.fetch.bind(globalThis);
  const chain = [];
  const run = (list, at, input, init) =>
    at < list.length
      ? list[at].handler(input, init, (next, nextInit) => run(list, at + 1, next, nextInit))
      : network(input, init);
  globalThis.fetch = async (input, init) => run(chain.slice(), 0, input, init);
  return {
    stages: STAGES,
    network,
    add(stage, handler) {
      const rank = STAGES.indexOf(stage);
      if (rank < 0) throw new Error(`oc: no fetch stage ${stage}`);
      const entry = { rank, handler };
      chain.splice(chain.findLastIndex((other) => other.rank <= rank) + 1, 0, entry);
      return () => {
        const at = chain.indexOf(entry);
        if (at >= 0) chain.splice(at, 1);
      };
    },
  };
})();
// end patch 080-one-fetch-chain
// patch 067-packed
var ocPacked = (() => {
  if (!__OC_PACKED__) return null;
  const base = new URL("./", __ocScriptUrl).href;
  const waiting = new Map();
  const loading = new Map();
  const fromBase64 = (data) => {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(data);
    const text = atob(data);
    const bytes = new Uint8Array(text.length);
    for (let at = 0; at < text.length; at++) bytes[at] = text.charCodeAt(at);
    return bytes;
  };
  const decode = (data) =>
    typeof data == "string" ? fromBase64(data) : new TextEncoder().encode(JSON.stringify(data));
  globalThis.__ocFile = (path, data) => waiting.get(path)?.(data);
  const load = (path) => {
    if (!loading.has(path))
      loading.set(
        path,
        new Promise((done) => {
          const tag = document.createElement("script");
          let open = true;
          const finish = (bytes) => {
            if (!open) return;
            open = false;
            waiting.delete(path);
            loading.delete(path);
            tag.remove();
            done(bytes);
          };
          waiting.set(path, (data) => finish(decode(data)));
          tag.onload = tag.onerror = () => finish(null);
          tag.src = `${base}${path}.js`;
          document.head.append(tag);
        }),
      );
    return loading.get(path);
  };
  const TYPES = {
    json: "application/json",
    js: "text/javascript",
    xml: "text/xml",
    txt: "text/plain",
    png: "image/png",
  };
  ocFetch.add("packed", async (input, init, next) => {
    if (typeof input == "string" && input.startsWith("//") && !/^https?:$/.test(location.protocol))
      input = `https:${input}`;
    const address = new URL(typeof input == "string" || input instanceof URL ? String(input) : input.url, base).href;
    if (!address.startsWith(base)) return next(input, init);
    const path = decodeURIComponent(address.slice(base.length).split(/[?#]/)[0]);
    const bytes = await load(path);
    if (!bytes) return new Response(null, { status: 404 });
    return new Response(bytes, {
      status: 200,
      headers: { "content-type": TYPES[path.split(".").pop()] ?? "application/octet-stream" },
    });
  });
  return { base };
})();
// end patch 067-packed

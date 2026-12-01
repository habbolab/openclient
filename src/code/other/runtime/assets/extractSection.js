function extractSection(i, e) {
  return i.match(new RegExp(`<${e}>\\s*([\\s\\S]*?)\\s*</${e}>`, "i"))?.[1] ?? "";
}
__name(extractSection, "extractSection");
function parseManifestAssets(i) {
  let e = [];
  let t = /<asset\b([^>]*?)(?:\/>|>([\s\S]*?)<\/asset>)/gi;
  let r;
  for (; (r = t.exec(i)) != null;) {
    let a = parseAttributes(r[1] ?? "");
    let s = r[2] ?? "";
    let o = a.get("name");
    if (o != null) {
      e.push({ name: o, mimeType: a.get("mimeType") ?? void 0, ref: a.get("ref") ?? void 0, params: parseParams(s) });
    }
  }
  return e;
}
__name(parseManifestAssets, "parseManifestAssets");
function parseManifestAliases(i) {
  let e = parseManifestAssets(i);
  let t = /<alias\b([^>]*?)(?:\/>|>([\s\S]*?)<\/alias>)/gi;
  let r;
  for (; (r = t.exec(i)) != null;) {
    let a = parseAttributes(r[1] ?? "");
    let s = a.get("name");
    let o = a.get("link");
    if (!(s == null || o == null)) {
      e.push({ name: s, mimeType: a.get("mimeType") ?? void 0, ref: o, params: parseParams(r[2] ?? "") });
    }
  }
  return e;
}
__name(parseManifestAliases, "parseManifestAliases");

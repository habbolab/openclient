function getBundleAssets(i) {
  return i.assets;
}
__name(getBundleAssets, "getBundleAssets");
function readArchiveAsLibraryBundle(i, e) {
  let t = i.metadata;
  let r = t.name ?? e;
  let a = [];
  let s = [...(t.aliases ?? [])];
  for (let [o, d] of i.files.entries()) {
    let c = i.getEntryInfo(o);
    let f = c?.mimeType ?? inferBundleAssetMimeType(o);
    if (f === "application/json") {
      let l = d.toString("utf8");
      let b = JSON.parse(l);
      r ??= b.documentClass ?? stripExtension(o);
      for (let [_, u] of Object.entries(b.aliases ?? {})) {
        let p = u?.link;
        if (!(typeof p != "string" || p === "")) {
          s.push({ name: _, ref: p, flipH: u.flipH === true, flipV: u.flipV === true });
        }
      }
      a.push({ name: o, mimeType: f, bytes: new Uint8Array(d.buffer, d.byteOffset, d.byteLength), params: c?.params });
      continue;
    }
    a.push({ name: o, mimeType: f, bytes: new Uint8Array(d.buffer, d.byteOffset, d.byteLength), params: c?.params });
  }
  return {
    name: r ?? inferLibraryNameFromAssets(a),
    manifest: t.manifest,
    assets: a,
    aliases: s,
    definitions: t.definitions,
  };
}
__name(readArchiveAsLibraryBundle, "readArchiveAsLibraryBundle");

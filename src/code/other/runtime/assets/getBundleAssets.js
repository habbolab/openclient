function getBundleAssets(i) {
  return i.assets;
}
__name(getBundleAssets, "getBundleAssets");
function readArchiveAsLibraryBundle(i, e) {
  let metadata = i.metadata;
  let r = metadata.name ?? e;
  let a = [];
  let s = [...(metadata.aliases ?? [])];
  for (let [o, d] of i.files.entries()) {
    let entryInfo = i.getEntryInfo(o);
    let mimeType = entryInfo?.mimeType ?? inferBundleAssetMimeType(o);
    if (mimeType === "application/json") {
      let l = d.toString("utf8");
      let b = JSON.parse(l);
      r ??= b.documentClass ?? stripExtension(o);
      for (let [_, u] of Object.entries(b.aliases ?? {})) {
        let link = u?.link;
        if (!(typeof link != "string" || link === "")) {
          s.push({ name: _, ref: link, flipH: u.flipH === true, flipV: u.flipV === true });
        }
      }
      a.push({
        name: o,
        mimeType,
        bytes: new Uint8Array(d.buffer, d.byteOffset, d.byteLength),
        params: entryInfo?.params,
      });
      continue;
    }
    a.push({
      name: o,
      mimeType,
      bytes: new Uint8Array(d.buffer, d.byteOffset, d.byteLength),
      params: entryInfo?.params,
    });
  }
  return {
    name: r ?? inferLibraryNameFromAssets(a),
    manifest: metadata.manifest,
    assets: a,
    aliases: s,
    definitions: metadata.definitions,
  };
}
__name(readArchiveAsLibraryBundle, "readArchiveAsLibraryBundle");

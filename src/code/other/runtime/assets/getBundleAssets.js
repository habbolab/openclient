function getBundleAssets(bundle) {
  return bundle.assets;
}
__name(getBundleAssets, "getBundleAssets");
function readArchiveAsLibraryBundle(archive, fallbackName) {
  let metadata = archive.metadata;
  let libraryName = metadata.name ?? fallbackName;
  let assets = [];
  let aliases = [...(metadata.aliases ?? [])];
  for (let [entryName, entryData] of archive.files.entries()) {
    let entryInfo = archive.getEntryInfo(entryName);
    let mimeType = entryInfo?.mimeType ?? inferBundleAssetMimeType(entryName);
    if (mimeType === "application/json") {
      let jsonText = entryData.toString("utf8");
      let json = JSON.parse(jsonText);
      libraryName ??= json.documentClass ?? stripExtension(entryName);
      for (let [aliasName, aliasData] of Object.entries(json.aliases ?? {})) {
        let link = aliasData?.link;
        if (!(typeof link != "string" || link === "")) {
          aliases.push({
            name: aliasName,
            ref: link,
            flipH: aliasData.flipH === true,
            flipV: aliasData.flipV === true,
          });
        }
      }
      assets.push({
        name: entryName,
        mimeType,
        bytes: new Uint8Array(entryData.buffer, entryData.byteOffset, entryData.byteLength),
        params: entryInfo?.params,
      });
      continue;
    }
    assets.push({
      name: entryName,
      mimeType,
      bytes: new Uint8Array(entryData.buffer, entryData.byteOffset, entryData.byteLength),
      params: entryInfo?.params,
    });
  }
  return {
    name: libraryName ?? inferLibraryNameFromAssets(assets),
    manifest: metadata.manifest,
    assets,
    aliases,
    definitions: metadata.definitions,
  };
}
__name(readArchiveAsLibraryBundle, "readArchiveAsLibraryBundle");

async function finalizeLibraryBundle(i, e, t) {
  if (isLoadedLibraryBundle(i)) {
    let o = appendGeneratedXmlAssets(i.assets, collectAssetNames(i.assets));
    return {
      ...i,
      name: i.name || e.libraryName,
      assets: o,
      manifest: i.manifest || buildManifestXml(i.name || e.libraryName, o, i.aliases),
      definitions: i.definitions instanceof Map ? i.definitions : new Map(),
      sourceType: "hab",
      sourceUrl: e.sourceUrl,
      resolvedUrl: t,
    };
  }
  let r = decodeBundleEntries(i.assets ?? []);
  let a = i.aliases ?? [];
  let s = appendGeneratedXmlAssets(r, collectAssetNames(r));
  return {
    name: i.name ?? e.libraryName,
    manifest: i.manifest ?? buildManifestXml(i.name ?? e.libraryName, s, a),
    assets: s,
    aliases: a,
    definitions: new Map(Object.entries(i.definitions ?? {})),
    sourceType: "hab",
    sourceUrl: e.sourceUrl,
    resolvedUrl: t,
  };
}
__name(finalizeLibraryBundle, "finalizeLibraryBundle");

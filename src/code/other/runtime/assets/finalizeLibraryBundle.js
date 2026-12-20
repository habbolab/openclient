async function finalizeLibraryBundle(i, e, resolvedUrl) {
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
      resolvedUrl,
    };
  }
  let r = decodeBundleEntries(i.assets ?? []);
  let aliases = i.aliases ?? [];
  let s = appendGeneratedXmlAssets(r, collectAssetNames(r));
  return {
    name: i.name ?? e.libraryName,
    manifest: i.manifest ?? buildManifestXml(i.name ?? e.libraryName, s, aliases),
    assets: s,
    aliases,
    definitions: new Map(Object.entries(i.definitions ?? {})),
    sourceType: "hab",
    sourceUrl: e.sourceUrl,
    resolvedUrl,
  };
}
__name(finalizeLibraryBundle, "finalizeLibraryBundle");

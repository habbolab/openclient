async function finalizeLibraryBundle(bundle, e, resolvedUrl) {
  if (isLoadedLibraryBundle(bundle)) {
    let bundleAssets = appendGeneratedXmlAssets(bundle.assets, collectAssetNames(bundle.assets));
    return {
      ...bundle,
      name: bundle.name || e.libraryName,
      assets: bundleAssets,
      manifest: bundle.manifest || buildManifestXml(bundle.name || e.libraryName, bundleAssets, bundle.aliases),
      definitions: bundle.definitions instanceof Map ? bundle.definitions : new Map(),
      sourceType: "hab",
      sourceUrl: e.sourceUrl,
      resolvedUrl,
    };
  }
  let decodedAssets = decodeBundleEntries(bundle.assets ?? []);
  let aliases = bundle.aliases ?? [];
  let assets = appendGeneratedXmlAssets(decodedAssets, collectAssetNames(decodedAssets));
  return {
    name: bundle.name ?? e.libraryName,
    manifest: bundle.manifest ?? buildManifestXml(bundle.name ?? e.libraryName, assets, aliases),
    assets,
    aliases,
    definitions: new Map(Object.entries(bundle.definitions ?? {})),
    sourceType: "hab",
    sourceUrl: e.sourceUrl,
    resolvedUrl,
  };
}
__name(finalizeLibraryBundle, "finalizeLibraryBundle");

async function finalizeLibraryBundle(bundle, request, resolvedUrl) {
  if (isLoadedLibraryBundle(bundle)) {
    let bundleAssets = appendGeneratedXmlAssets(bundle.assets, collectAssetNames(bundle.assets));
    return {
      ...bundle,
      name: bundle.name || request.libraryName,
      assets: bundleAssets,
      manifest: bundle.manifest || buildManifestXml(bundle.name || request.libraryName, bundleAssets, bundle.aliases),
      definitions: bundle.definitions instanceof Map ? bundle.definitions : new Map(),
      sourceType: "hab",
      sourceUrl: request.sourceUrl,
      resolvedUrl,
    };
  }
  let decodedAssets = decodeBundleEntries(bundle.assets ?? []);
  let aliases = bundle.aliases ?? [];
  let assets = appendGeneratedXmlAssets(decodedAssets, collectAssetNames(decodedAssets));
  return {
    name: bundle.name ?? request.libraryName,
    manifest: bundle.manifest ?? buildManifestXml(bundle.name ?? request.libraryName, assets, aliases),
    assets,
    aliases,
    definitions: new Map(Object.entries(bundle.definitions ?? {})),
    sourceType: "hab",
    sourceUrl: request.sourceUrl,
    resolvedUrl,
  };
}
__name(finalizeLibraryBundle, "finalizeLibraryBundle");

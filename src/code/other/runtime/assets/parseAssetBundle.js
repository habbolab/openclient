function parseAssetBundle(i, e) {
  try {
    return readArchiveAsLibraryBundle(AssetBundleArchive.from(i));
  } catch (t) {
    throw new Error(`Failed to parse HAB asset bundle from ${e}: ${t instanceof Error ? t.message : String(t)}`);
  }
}
__name(parseAssetBundle, "parseAssetBundle");

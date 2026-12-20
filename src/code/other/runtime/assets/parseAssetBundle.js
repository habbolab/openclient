function parseAssetBundle(bytes, source) {
  try {
    return readArchiveAsLibraryBundle(AssetBundleArchive.from(bytes));
  } catch (error) {
    throw new Error(
      `Failed to parse HAB asset bundle from ${source}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}
__name(parseAssetBundle, "parseAssetBundle");

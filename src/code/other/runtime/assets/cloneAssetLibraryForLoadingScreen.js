function cloneAssetLibraryForLoadingScreen(sourceLibrary, libraryName) {
  let assetLibrary = new AssetLibrary(libraryName, sourceLibrary.manifest);
  for (let assetName of sourceLibrary.nameArray) {
    let sourceAsset = sourceLibrary.getAssetByName(assetName);
    let declaration = sourceAsset?.declaration;
    if (sourceAsset == null || declaration == null) continue;
    let asset = assetLibrary.createAsset(assetName, declaration);
    asset?.setUnknownContent(cloneAssetContentForLoadingScreen(sourceAsset.content));
  }
  return assetLibrary;
}
__name(cloneAssetLibraryForLoadingScreen, "copyAssetLibrary");

function cloneAssetLibraryForLoadingScreen(sourceLibrary, e) {
  let assetLibrary = new AssetLibrary(e, sourceLibrary.manifest);
  for (let assetName of sourceLibrary.nameArray) {
    let assetByName = sourceLibrary.getAssetByName(assetName);
    let declaration = assetByName?.declaration;
    if (assetByName == null || declaration == null) continue;
    let asset = assetLibrary.createAsset(assetName, declaration);
    asset?.setUnknownContent(cloneAssetContentForLoadingScreen(assetByName.content));
  }
  return assetLibrary;
}
__name(cloneAssetLibraryForLoadingScreen, "copyAssetLibrary");

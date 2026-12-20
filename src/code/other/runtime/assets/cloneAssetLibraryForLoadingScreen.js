function cloneAssetLibraryForLoadingScreen(i, e) {
  let assetLibrary = new AssetLibrary(e, i.manifest);
  for (let r of i.nameArray) {
    let assetByName = i.getAssetByName(r);
    let declaration = assetByName?.declaration;
    if (assetByName == null || declaration == null) continue;
    let asset = assetLibrary.createAsset(r, declaration);
    asset?.setUnknownContent(cloneAssetContentForLoadingScreen(assetByName.content));
  }
  return assetLibrary;
}
__name(cloneAssetLibraryForLoadingScreen, "copyAssetLibrary");

function createLocalizationManagerBootstrap(i, e = 0) {
  let t = requirePreloadedAssetLibrary(localizationComLibraryHandle);
  let r = copyAssetLibrary(t, "_assetsLocalizationBootstrap@");
  return new HabboLocalizationManagerBootstrap(i, e, r);
}
__name(createLocalizationManagerBootstrap, "createLocalizationManagerBootstrap");
function copyAssetLibrary(i, e) {
  let assetLibrary = new AssetLibrary(e, i.manifest);
  for (let r of i.nameArray) {
    let assetByName = i.getAssetByName(r);
    let declaration = assetByName?.declaration;
    if (assetByName == null || declaration == null) continue;
    let asset = assetLibrary.createAsset(r, declaration);
    asset?.setUnknownContent(cloneAssetContent(assetByName.content));
  }
  return assetLibrary;
}
__name(copyAssetLibrary, "copyAssetLibrary");

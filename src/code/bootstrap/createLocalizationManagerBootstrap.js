function createLocalizationManagerBootstrap(context, flags = 0) {
  let preloadedAssetLibrary = requirePreloadedAssetLibrary(localizationComLibraryHandle);
  let assetLibraryCopy = copyAssetLibrary(preloadedAssetLibrary, "_assetsLocalizationBootstrap@");
  return new HabboLocalizationManagerBootstrap(context, flags, assetLibraryCopy);
}
__name(createLocalizationManagerBootstrap, "createLocalizationManagerBootstrap");
function copyAssetLibrary(sourceLibrary, name) {
  let assetLibrary = new AssetLibrary(name, sourceLibrary.manifest);
  for (let assetName of sourceLibrary.nameArray) {
    let sourceAsset = sourceLibrary.getAssetByName(assetName);
    let declaration = sourceAsset?.declaration;
    if (sourceAsset == null || declaration == null) continue;
    let asset = assetLibrary.createAsset(assetName, declaration);
    asset?.setUnknownContent(cloneAssetContent(sourceAsset.content));
  }
  return assetLibrary;
}
__name(copyAssetLibrary, "copyAssetLibrary");

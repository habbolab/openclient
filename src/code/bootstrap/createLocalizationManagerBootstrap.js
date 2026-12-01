function createLocalizationManagerBootstrap(i, e = 0) {
  let t = requirePreloadedAssetLibrary(localizationComLibraryHandle);
  let r = copyAssetLibrary(t, "_assetsLocalizationBootstrap@");
  return new HabboLocalizationManagerBootstrap(i, e, r);
}
__name(createLocalizationManagerBootstrap, "createLocalizationManagerBootstrap");
function copyAssetLibrary(i, e) {
  let t = new AssetLibrary(e, i.manifest);
  for (let r of i.nameArray) {
    let a = i.getAssetByName(r);
    let s = a?.declaration;
    if (a == null || s == null) continue;
    let o = t.createAsset(r, s);
    o?.setUnknownContent(cloneAssetContent(a.content));
  }
  return t;
}
__name(copyAssetLibrary, "copyAssetLibrary");

function cloneAssetLibraryForLogin(i, e) {
  let t = new AssetLibrary(e, i.manifest);
  for (let r of i.nameArray) {
    let a = i.getAssetByName(r);
    let s = a?.declaration;
    if (a == null || s == null) continue;
    let o = t.createAsset(r, s);
    o?.setUnknownContent(cloneAssetContentForLogin(a.content));
  }
  return t;
}
__name(cloneAssetLibraryForLogin, "copyAssetLibrary");

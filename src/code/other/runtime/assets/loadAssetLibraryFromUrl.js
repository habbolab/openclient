function loadAssetLibraryFromUrl(i, e, t = true) {
  let r = new AssetLibrary(e);
  let a = new LibraryLoader();
  return new Promise((s, o) => {
    let d = __name(() => {
      r.removeEventListener(AssetLibrary.ASSET_LIBRARY_READY, c);
      r.removeEventListener(AssetLibrary.ASSET_LIBRARY_LOAD_ERROR, f);
    }, "cleanup");
    let c = __name(() => {
      d();
      s(r);
    }, "finishLoad");
    let f = __name(() => {
      console.error(`[AssetLibrary] Error: ${e}`, a.getLastErrorMessage());
      d();
      o(new Error(a.getLastErrorMessage() || `Failed to load asset library "${e}" from ${i}.`));
    }, "onError");
    r.addEventListener(AssetLibrary.ASSET_LIBRARY_READY, c);
    r.addEventListener(AssetLibrary.ASSET_LIBRARY_LOAD_ERROR, f);
    r.loadFromFile(a, t);
    a.load(new URLRequest(i));
  });
}
__name(loadAssetLibraryFromUrl, "loadAssetLibraryFromUrl");

function loadAssetLibraryFromUrl(i, e, t = true) {
  let assetLibrary = new AssetLibrary(e);
  let libraryLoader = new LibraryLoader();
  return new Promise((s, o) => {
    let d = __name(() => {
      assetLibrary.removeEventListener(AssetLibrary.ASSET_LIBRARY_READY, c);
      assetLibrary.removeEventListener(AssetLibrary.ASSET_LIBRARY_LOAD_ERROR, f);
    }, "cleanup");
    let c = __name(() => {
      d();
      s(assetLibrary);
    }, "finishLoad");
    let f = __name(() => {
      console.error(`[AssetLibrary] Error: ${e}`, libraryLoader.getLastErrorMessage());
      d();
      o(new Error(libraryLoader.getLastErrorMessage() || `Failed to load asset library "${e}" from ${i}.`));
    }, "onError");
    assetLibrary.addEventListener(AssetLibrary.ASSET_LIBRARY_READY, c);
    assetLibrary.addEventListener(AssetLibrary.ASSET_LIBRARY_LOAD_ERROR, f);
    assetLibrary.loadFromFile(libraryLoader, t);
    libraryLoader.load(new URLRequest(i));
  });
}
__name(loadAssetLibraryFromUrl, "loadAssetLibraryFromUrl");

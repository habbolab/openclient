function loadAssetLibraryFromUrl(url, libraryName, fetchContentsOnLoad = true) {
  let assetLibrary = new AssetLibrary(libraryName);
  let libraryLoader = new LibraryLoader();
  return new Promise((resolve, reject) => {
    let cleanup = __name(() => {
      assetLibrary.removeEventListener(AssetLibrary.ASSET_LIBRARY_READY, finishLoad);
      assetLibrary.removeEventListener(AssetLibrary.ASSET_LIBRARY_LOAD_ERROR, onError);
    }, "cleanup");
    let finishLoad = __name(() => {
      cleanup();
      resolve(assetLibrary);
    }, "finishLoad");
    let onError = __name(() => {
      console.error(`[AssetLibrary] Error: ${libraryName}`, libraryLoader.getLastErrorMessage());
      cleanup();
      reject(
        new Error(libraryLoader.getLastErrorMessage() || `Failed to load asset library "${libraryName}" from ${url}.`),
      );
    }, "onError");
    assetLibrary.addEventListener(AssetLibrary.ASSET_LIBRARY_READY, finishLoad);
    assetLibrary.addEventListener(AssetLibrary.ASSET_LIBRARY_LOAD_ERROR, onError);
    assetLibrary.loadFromFile(libraryLoader, fetchContentsOnLoad);
    libraryLoader.load(new URLRequest(url));
  });
}
__name(loadAssetLibraryFromUrl, "loadAssetLibraryFromUrl");

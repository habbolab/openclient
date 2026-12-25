function createAssetLibraryHandle(libraryName, libraryUrl, fetchContentsOnLoad = true) {
  let library = null;
  let pendingLoad = null;
  return {
    name: libraryName,
    get() {
      return library?.disposed ? null : library;
    },
    load() {
      if (library?.disposed) {
        library = null;
        pendingLoad = null;
      }
      if (library != null) return Promise.resolve(library);
      if (pendingLoad != null) return pendingLoad;
      let resolvedUrl = globalThis.__habboResolveAssetLibraryUrl?.(libraryUrl, libraryName) ?? libraryUrl;
      pendingLoad = loadAssetLibraryFromUrl(resolvedUrl, libraryName, fetchContentsOnLoad)
        .then((loadedLibrary) => {
          library = loadedLibrary;
          return loadedLibrary;
        })
        .catch((error) => {
          throw ((pendingLoad = null), error);
        });
      return pendingLoad;
    },
    reset() {
      library?.dispose();
      library = null;
      pendingLoad = null;
    },
  };
}
__name(createAssetLibraryHandle, "createAssetLibraryHandle");

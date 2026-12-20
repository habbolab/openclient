function requirePreloadedAssetLibrary(library) {
  let loadedLibrary = library.get();
  if (loadedLibrary == null)
    throw new Error(`Asset library "${library.name}" must be preloaded before component instantiation.`);
  return loadedLibrary;
}
__name(requirePreloadedAssetLibrary, "requirePreloadedAssetLibrary");

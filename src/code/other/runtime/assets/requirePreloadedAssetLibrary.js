function requirePreloadedAssetLibrary(i) {
  let e = i.get();
  if (e == null) throw new Error(`Asset library "${i.name}" must be preloaded before component instantiation.`);
  return e;
}
__name(requirePreloadedAssetLibrary, "requirePreloadedAssetLibrary");

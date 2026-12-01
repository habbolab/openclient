function requireAssetLibraryCollection(i) {
  if (!(i.assets instanceof AssetLibraryCollection))
    throw new Error("AvatarRenderManager requires an AssetLibraryCollection context");
  return i.assets;
}
__name(requireAssetLibraryCollection, "requireAssetLibraryCollection");

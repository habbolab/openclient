function requireAssetLibraryCollection(context) {
  if (!(context.assets instanceof AssetLibraryCollection))
    throw new Error("AvatarRenderManager requires an AssetLibraryCollection context");
  return context.assets;
}
__name(requireAssetLibraryCollection, "requireAssetLibraryCollection");

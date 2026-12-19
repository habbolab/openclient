// patch 056-neutral-bundle-names
var avatarRenderAssetLibraryUrl = new URL("./bundles/avatar-render-lib.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var avatarRenderAssetLibraryHandle = createAssetLibraryHandle("HabboAvatarRenderLib", avatarRenderAssetLibraryUrl);
function getAvatarRenderAssetLibrary() {
  return avatarRenderAssetLibraryHandle.get();
}
__name(getAvatarRenderAssetLibrary, "getAvatarRenderAssetLibrary");

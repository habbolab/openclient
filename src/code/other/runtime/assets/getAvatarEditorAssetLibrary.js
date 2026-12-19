// patch 056-neutral-bundle-names
var avatarEditorAssetLibraryUrl = new URL("./bundles/avatar-editor-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var avatarEditorAssetLibraryHandle = createAssetLibraryHandle("HabboAvatarEditorCom", avatarEditorAssetLibraryUrl);
function getAvatarEditorAssetLibrary() {
  return avatarEditorAssetLibraryHandle.get();
}
__name(getAvatarEditorAssetLibrary, "getAvatarEditorAssetLibrary");

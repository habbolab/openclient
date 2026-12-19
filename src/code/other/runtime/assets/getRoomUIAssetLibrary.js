// patch 056-neutral-bundle-names
var roomUIBundleUrl = new URL("./bundles/room-ui-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var roomUIBundle = createAssetLibraryHandle("HabboRoomUICom", roomUIBundleUrl);
function getRoomUIAssetLibrary() {
  return roomUIBundle.get();
}
__name(getRoomUIAssetLibrary, "getRoomUIAssetLibrary");

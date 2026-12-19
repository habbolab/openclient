// patch 056-neutral-bundle-names
var userDefinedRoomEventsBundleUrl = new URL(
  "./bundles/user-defined-room-events-com.hab",
  import.meta.url,
).toString();
// end patch 056-neutral-bundle-names
var userDefinedRoomEventsBundle = createAssetLibraryHandle(
  "HabboUserDefinedRoomEventsCom",
  userDefinedRoomEventsBundleUrl,
);
function getUserDefinedRoomEventsAssetLibrary() {
  return userDefinedRoomEventsBundle.get();
}
__name(getUserDefinedRoomEventsAssetLibrary, "getUserDefinedRoomEventsAssetLibrary");

// patch 056-neutral-bundle-names
var userDefinedRoomEventsBundleUrl = new URL(
  "./bundles/user-defined-room-events-com.hab",
  import.meta.url,
).toString();
var userDefinedRoomEventsBundle = createAssetLibraryHandle(
  "HabboUserDefinedRoomEventsCom",
  userDefinedRoomEventsBundleUrl,
);
function getUserDefinedRoomEventsAssetLibrary() {
  return userDefinedRoomEventsBundle.get();
}
__name(getUserDefinedRoomEventsAssetLibrary, "getUserDefinedRoomEventsAssetLibrary");

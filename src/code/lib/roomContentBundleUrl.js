// patch 056-neutral-bundle-names
var roomContentBundleUrl = new URL("./bundles/room-content.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var roomContentAssetLibrary = createAssetLibraryHandle("HabboRoomContent", roomContentBundleUrl);

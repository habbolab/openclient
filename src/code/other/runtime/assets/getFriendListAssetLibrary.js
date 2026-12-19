// patch 056-neutral-bundle-names
var friendListBundleUrl = new URL("./bundles/friend-list-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var friendListBundle = createAssetLibraryHandle("HabboFriendListCom", friendListBundleUrl);
function getFriendListAssetLibrary() {
  return friendListBundle.get();
}
__name(getFriendListAssetLibrary, "getFriendListAssetLibrary");

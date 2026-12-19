// patch 056-neutral-bundle-names
var friendBarBundleUrl = new URL("./bundles/friend-bar-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var friendBarBundle = createAssetLibraryHandle("HabboFriendBarCom", friendBarBundleUrl);
function getFriendBarAssetLibrary() {
  return friendBarBundle.get();
}
__name(getFriendBarAssetLibrary, "getFriendBarAssetLibrary");

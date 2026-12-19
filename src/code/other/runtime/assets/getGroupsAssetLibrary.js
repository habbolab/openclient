// patch 056-neutral-bundle-names
var groupsBundleUrl = new URL("./bundles/groups-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var groupsBundle = createAssetLibraryHandle("HabboGroupsCom", groupsBundleUrl);
function getGroupsAssetLibrary() {
  return groupsBundle.get();
}
__name(getGroupsAssetLibrary, "getGroupsAssetLibrary");

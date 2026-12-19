// patch 056-neutral-bundle-names
var newNavigatorBundleUrl = new URL("./bundles/new-navigator.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var newNavigatorBundle = createAssetLibraryHandle("HabboNewNavigatorCom", newNavigatorBundleUrl);
function getNewNavigatorAssetLibrary() {
  return newNavigatorBundle.get();
}
__name(getNewNavigatorAssetLibrary, "getNewNavigatorAssetLibrary");

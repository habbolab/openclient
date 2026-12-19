// patch 056-neutral-bundle-names
var toolbarBundleUrl = new URL("./bundles/toolbar-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var toolbarBundle = createAssetLibraryHandle("HabboToolbarCom", toolbarBundleUrl);
function getToolbarAssetLibrary() {
  return toolbarBundle.get();
}
__name(getToolbarAssetLibrary, "getToolbarAssetLibrary");

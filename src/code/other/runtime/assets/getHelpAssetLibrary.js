// patch 056-neutral-bundle-names
var helpBundleUrl = new URL("./bundles/help-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var helpBundle = createAssetLibraryHandle("HabboHelpCom", helpBundleUrl);
function getHelpAssetLibrary() {
  return helpBundle.get();
}
__name(getHelpAssetLibrary, "getHelpAssetLibrary");

// patch 056-neutral-bundle-names
var navigatorBundleUrl = new URL("./bundles/navigator-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var navigatorBundle = createAssetLibraryHandle("HabboNavigatorCom", navigatorBundleUrl);
function getNavigatorAssetLibrary() {
  return navigatorBundle.get();
}
__name(getNavigatorAssetLibrary, "getNavigatorAssetLibrary");

// patch 056-neutral-bundle-names
var localizationComLibraryUrl = new URL("./bundles/localization-com.hab", import.meta.url).toString();
var localizationComLibraryHandle = createAssetLibraryHandle("HabboLocalizationCom", localizationComLibraryUrl);
function getLocalizationComLibrary() {
  return localizationComLibraryHandle.get();
}
__name(getLocalizationComLibrary, "getLocalizationComLibrary");

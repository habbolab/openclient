// patch 056-neutral-bundle-names
var configurationComLibraryUrl = new URL("./bundles/configuration-com.hab", import.meta.url).toString();
var configurationComLibraryHandle = createAssetLibraryHandle("HabboConfigurationCom", configurationComLibraryUrl);
function getConfigurationComLibrary() {
  return configurationComLibraryHandle.get();
}
__name(getConfigurationComLibrary, "getConfigurationComLibrary");

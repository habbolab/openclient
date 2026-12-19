// patch 056-neutral-bundle-names
var communicationDemoBundleUrl = new URL("./bundles/communication-demo-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var communicationDemoBundle = createAssetLibraryHandle("HabboCommunicationDemoCom", communicationDemoBundleUrl);
function getCommunicationDemoAssetLibrary() {
  return communicationDemoBundle.get();
}
__name(getCommunicationDemoAssetLibrary, "getCommunicationDemoAssetLibrary");

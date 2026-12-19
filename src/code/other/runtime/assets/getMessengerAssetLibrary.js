// patch 056-neutral-bundle-names
var messengerBundleUrl = new URL("./bundles/messenger-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var messengerBundle = createAssetLibraryHandle("HabboMessengerCom", messengerBundleUrl);
function getMessengerAssetLibrary() {
  return messengerBundle.get();
}
__name(getMessengerAssetLibrary, "getMessengerAssetLibrary");

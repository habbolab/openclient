// patch 056-neutral-bundle-names
var freeFlowChatBundleUrl = new URL("./bundles/free-flow-chat-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var freeFlowChatBundle = createAssetLibraryHandle("HabboFreeFlowChatCom", freeFlowChatBundleUrl);
function getFreeFlowChatAssetLibrary() {
  return freeFlowChatBundle.get();
}
__name(getFreeFlowChatAssetLibrary, "getFreeFlowChatAssetLibrary");

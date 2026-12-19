// patch 056-neutral-bundle-names
var questEngineBundleUrl = new URL("./bundles/quest-engine-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var questEngineBundle = createAssetLibraryHandle("HabboQuestEngineCom", questEngineBundleUrl);
function getQuestEngineAssetLibrary() {
  return questEngineBundle.get();
}
__name(getQuestEngineAssetLibrary, "getQuestEngineAssetLibrary");

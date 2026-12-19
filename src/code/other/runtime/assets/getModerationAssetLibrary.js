// patch 056-neutral-bundle-names
var moderationBundleUrl = new URL("./bundles/moderation-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var moderationBundle = createAssetLibraryHandle("HabboModerationCom", moderationBundleUrl);
function getModerationAssetLibrary() {
  return moderationBundle.get();
}
__name(getModerationAssetLibrary, "getModerationAssetLibrary");

// patch 056-neutral-bundle-names
var soundManagerBundleUrl = new URL("./bundles/sound-manager-flash10-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var soundManagerBundle = createAssetLibraryHandle("HabboSoundManagerFlash10Com", soundManagerBundleUrl);
function getSoundManagerAssetLibrary() {
  return soundManagerBundle.get();
}
__name(getSoundManagerAssetLibrary, "getSoundManagerAssetLibrary");

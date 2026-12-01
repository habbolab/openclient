async function preloadShellAssets() {
  await Promise.all([
    loadAirAssetLibrary(),
    loadLoaderUiAssetLibrary(),
    loadConfigurationComLibrary(),
    loadLocalizationComLibrary(),
  ]);
  await registerLoaderFonts();
}
__name(preloadShellAssets, "preloadShellAssets");

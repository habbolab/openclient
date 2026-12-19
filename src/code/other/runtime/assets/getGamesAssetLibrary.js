// patch 056-neutral-bundle-names
var gamesBundleUrl = new URL("./bundles/games-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var gamesBundle = createAssetLibraryHandle("HabboGamesCom", gamesBundleUrl);
function getGamesAssetLibrary() {
  return gamesBundle.get();
}
__name(getGamesAssetLibrary, "getGamesAssetLibrary");

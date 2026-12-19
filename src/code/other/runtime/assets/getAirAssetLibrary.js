var airAssetImageDecoder = new PngBitmapDataDecoder();
var airAssetBitmapCache = new Map();
// patch 056-neutral-bundle-names
var airAssetLibraryUrl = new URL("./bundles/air.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var airAssetLibraryHandle = createAssetLibraryHandle("HabboAir", airAssetLibraryUrl);
function getAirAssetLibrary() {
  return airAssetLibraryHandle.get();
}
__name(getAirAssetLibrary, "getAirAssetLibrary");

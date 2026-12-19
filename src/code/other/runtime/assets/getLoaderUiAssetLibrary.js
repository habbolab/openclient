// patch 056-neutral-bundle-names
var loaderUiLibraryUrl = new URL("./bundles/loader-ui.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var loaderUiLibraryHandle = createAssetLibraryHandle("HabboLoaderUI", loaderUiLibraryUrl);
var loaderUiPngDecoder = new PngBitmapDataDecoder();
var loaderUiBitmapCache = new Map();
function getLoaderUiAssetLibrary() {
  return loaderUiLibraryHandle.get();
}
__name(getLoaderUiAssetLibrary, "getLoaderUiAssetLibrary");

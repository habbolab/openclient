// patch 056-neutral-bundle-names
var catalogAssetLibraryUrl = new URL("./bundles/catalog-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var catalogAssetLibraryHandle = createAssetLibraryHandle("HabboCatalogCom", catalogAssetLibraryUrl);
function getCatalogAssetLibrary() {
  return catalogAssetLibraryHandle.get();
}
__name(getCatalogAssetLibrary, "getCatalogAssetLibrary");

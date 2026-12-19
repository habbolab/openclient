// patch 056-neutral-bundle-names
var inventoryBundleUrl = new URL("./bundles/inventory-com.hab", import.meta.url).toString();
// end patch 056-neutral-bundle-names
var inventoryBundle = createAssetLibraryHandle("HabboInventoryCom", inventoryBundleUrl);
function getInventoryAssetLibrary() {
  return inventoryBundle.get();
}
__name(getInventoryAssetLibrary, "getInventoryAssetLibrary");

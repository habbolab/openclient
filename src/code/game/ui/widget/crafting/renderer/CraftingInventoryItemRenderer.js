var CraftingInventoryItemRenderer = class extends FurniThumbnailRendererBase {
  static {
    __name(this, "CraftingInventoryItemRenderer");
  }
  constructor(craftingFurnitureItem, t, craftingWidget) {
    super(craftingFurnitureItem, t, craftingWidget);
  }
  onTriggered() {
    if (
      this._widget == null ||
      this._widget.craftingInProgress ||
      this._widget.inventoryDirty ||
      !this._widget.mixerCtrl.canAdd()
    )
      return;
    let itemToMixer = this.content?.getItemToMixer() ?? 0;
    if (itemToMixer !== 0) {
      this._widget.showSecretRecipeView();
      this._widget.mixerCtrl.addItemToMixer(this.content, itemToMixer);
      this._widget.inventoryCtrl.updateItemCounts();
    }
  }
  updateItemCount() {
    if (this.content != null) {
      this.updateGroupItemCount(this.content.countInInventory);
      this.updateBitmapBlend(this.content.countInInventory > 0);
    }
  }
};

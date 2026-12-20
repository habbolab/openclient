var CraftingMixerItemRenderer = class extends FurniThumbnailRendererBase {
  static {
    __name(this, "CraftingMixerItemRenderer");
  }
  _inventoryId = 0;
  constructor(craftingFurnitureItem, window, craftingWidget) {
    super(craftingFurnitureItem, window, craftingWidget);
  }
  onTriggered() {
    if (!(this._widget == null || this._widget.craftingInProgress || this._widget.inventoryDirty)) {
      if (this._inventoryId === 0) {
        this._widget.setInfoState(CraftingInfoStateEnum.ITEM_NOT_IN_INVENTORY, this.furnitureData);
        return;
      }
      if (this._widget.inSecretRecipeMode) {
        this._widget.mixerCtrl.removeListItem(this);
      }
    }
  }
  returnItemToInventory() {
    if (this._inventoryId !== 0) {
      this._data?.returnItemToInventory(this._inventoryId);
    }
    this.dispose();
  }
  updateItemCount() {
    this.updateBitmapBlend(this._inventoryId !== 0);
  }
  get inventoryId() {
    return this._inventoryId;
  }
  set inventoryId(inventoryId) {
    this._inventoryId = inventoryId;
    this.updateItemCount();
  }
};

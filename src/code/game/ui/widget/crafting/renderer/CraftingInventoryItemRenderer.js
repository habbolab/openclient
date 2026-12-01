var CraftingInventoryItemRenderer = class extends FurniThumbnailRendererBase {
  static {
    __name(this, "CraftingInventoryItemRenderer");
  }
  constructor(e, t, r) {
    super(e, t, r);
  }
  onTriggered() {
    if (
      this._widget == null ||
      this._widget.craftingInProgress ||
      this._widget.inventoryDirty ||
      !this._widget.mixerCtrl.canAdd()
    )
      return;
    let e = this.content?.getItemToMixer() ?? 0;
    if (e !== 0) {
      this._widget.showSecretRecipeView();
      this._widget.mixerCtrl.addItemToMixer(this.content, e);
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

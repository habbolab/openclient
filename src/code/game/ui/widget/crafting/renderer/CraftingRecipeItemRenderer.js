var CraftingRecipeItemRenderer = class extends FurniThumbnailRendererBase {
  static {
    __name(this, "CraftingRecipeItemRenderer");
  }
  constructor(craftingFurnitureItem, window, craftingWidget) {
    super(craftingFurnitureItem, window, craftingWidget);
    this.hideItemCount();
  }
  onTriggered() {
    if (!(this._widget == null || this.content == null || this._widget.craftingInProgress)) {
      this._widget.showCraftableProduct(this.content);
    }
  }
};

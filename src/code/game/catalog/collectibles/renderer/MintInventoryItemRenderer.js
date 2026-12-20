var MintInventoryItemRenderer = class extends AbstractCollectibleItemRenderer {
  constructor(collectiblesController, collectiblesProductItem, clickTarget, mintInventoryListWidget, amount) {
    super(collectiblesController, new MintableItemWrapper(collectiblesProductItem, amount), clickTarget);
    this._mintInventoryListWidget = mintInventoryListWidget;
    this.refreshVisuals();
  }
  static {
    __name(this, "MintInventoryItemRenderer");
  }
  updateVisuals() {
    if (this.amountText != null) {
      this.amountText.caption = this.isComplete ? `x${this.renderableItem.amount}` : "-";
    }
    if (this.amountTextBorder != null) {
      this.amountTextBorder.color = this.isComplete ? 3374080 : 7441834;
    }
  }
  get item() {
    return this.renderableItem.productItem;
  }
  onClick(windowMouseEvent) {
    this._mintInventoryListWidget.selectItem(this);
  }
  completeColoring() {
    return this.incompleteColoring();
  }
  get borderOutline() {
    return this.container?.findChildByName("border_outline");
  }
  get borderBackground() {
    return this.container?.findChildByName("border_background");
  }
  get amountText() {
    return this.container?.findChildByName("number");
  }
  get amountTextBorder() {
    return this.container?.findChildByName("text_border");
  }
  get bitmapWindow() {
    return this.container?.findChildByTag("BITMAP");
  }
  get unknownImageWindow() {
    return this.container?.findChildByName("unknown_image");
  }
  get badgeImageWindow() {
    return this.container?.findChildByName("badge_image_widget");
  }
  get petImageWindow() {
    return this.container?.findChildByName("pet_image_widget");
  }
};

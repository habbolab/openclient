var CollectibleItemRenderer = class extends AbstractCollectibleItemRenderer {
  constructor(collectiblesController, collectibleItem, clickTarget, collectionView) {
    super(collectiblesController, new CollectionItemWrapper(collectibleItem), clickTarget);
    this._collectionView = collectionView;
    this.refreshVisuals();
  }
  static {
    __name(this, "CollectibleItemRenderer");
  }
  updateVisuals() {
    if (this.amountText != null) {
      this.amountText.caption = `x${this.item.amount}`;
    }
    if (this.amountTextBorder != null) {
      this.amountTextBorder.color = this.isComplete ? 3374080 : 7441834;
    }
    if (this.checkmarkIcon != null) {
      this.checkmarkIcon.visible = this.isComplete;
    }
  }
  get item() {
    return this.renderableItem.collectionItem;
  }
  onClick(windowMouseEvent) {
    this._collectionView.selectItem(this);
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
  get checkmarkIcon() {
    return this.container?.findChildByName("checkmark_icon");
  }
};

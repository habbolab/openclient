var ShopCollectibleItemRenderer = class extends AbstractCollectibleItemRenderer {
  constructor(t, r, a, s) {
    super(t, new BaseItemWrapper(r.productInfo), a);
    this._offer = r;
    this._shopTab = s;
    this.refreshVisuals();
  }
  static {
    __name(this, "ShopCollectibleItemRenderer");
  }
  updateVisuals() {
    if (this.amountText != null) {
      this.amountText.caption = String(this._offer.emeraldPrice);
    }
  }
  get item() {
    return this.renderableItem.baseItem;
  }
  get offer() {
    return this._offer;
  }
  onClick(t) {
    this._shopTab.selectItem(this);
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

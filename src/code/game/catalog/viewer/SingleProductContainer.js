var SingleProductContainer = class extends ProductContainer {
  static {
    __name(this, "SingleProductContainer");
  }
  constructor(unknownIHabboCatalog1, products, catalog) {
    super(unknownIHabboCatalog1, products, catalog);
  }
  initProductIcon(roomEngine, stuffData = null) {
    let iconImage =
      this.firstProduct?.initIcon(this, this, this, this.offer, this.targetIcon, stuffData, this.onPreviewImageReady) ??
      null;
    this.setIconImage(iconImage, true);
  }
  enableLimitedItemLayout() {
    let childByName = this._view?.findChildByName("unique_item_background_bitmap");
    if (childByName != null) {
      childByName.visible = true;
    }
    let childByName2 = this._view?.findChildByName("unique_item_overlay_container");
    let widget = childByName2?.widget;
    if (childByName2 != null && widget != null && this.firstProduct != null) {
      childByName2.visible = true;
      widget.serialNumber = this.firstProduct.uniqueLimitedItemSeriesSize;
      widget.animated = true;
    }
    let childByName3 = this._view?.findChildByName("unique_item_sold_out_bitmap");
    if (childByName3 != null) {
      childByName3.visible = (this.firstProduct?.uniqueLimitedItemsLeft ?? 0) === 0;
    }
  }
  set view(view) {
    super.view = view;
    if (this.offer.product?.isUniqueLimitedItem) {
      this.enableLimitedItemLayout();
    }
  }
  get view() {
    return super.view;
  }
  get useWideView() {
    return this.offer instanceof Offer ? this.offer.isSingleChatStyle : false;
  }
  onPreviewImageReady = __name((event) => {
    let target = event.target;
    if (!this.disposed && this.offer.page?.viewer.catalog != null && target?.assetName != null) {
      this.catalog?.setImageFromAsset(this.targetIcon, target.assetName, null);
    }
  }, "onPreviewImageReady");
};

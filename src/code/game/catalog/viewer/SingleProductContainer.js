var SingleProductContainer = class extends ProductContainer {
  static {
    __name(this, "SingleProductContainer");
  }
  constructor(e, t, r) {
    super(e, t, r);
  }
  initProductIcon(e, t = null) {
    let a =
      this.firstProduct?.initIcon(this, this, this, this.offer, this.targetIcon, t, this.onPreviewImageReady) ?? null;
    this.setIconImage(a, true);
  }
  enableLimitedItemLayout() {
    let e = this._view?.findChildByName("unique_item_background_bitmap");
    if (e != null) {
      e.visible = true;
    }
    let t = this._view?.findChildByName("unique_item_overlay_container");
    let r = t?.widget;
    if (t != null && r != null && this.firstProduct != null) {
      t.visible = true;
      r.serialNumber = this.firstProduct.uniqueLimitedItemSeriesSize;
      r.animated = true;
    }
    let a = this._view?.findChildByName("unique_item_sold_out_bitmap");
    if (a != null) {
      a.visible = (this.firstProduct?.uniqueLimitedItemsLeft ?? 0) === 0;
    }
  }
  set view(e) {
    super.view = e;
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
  onPreviewImageReady = __name((e) => {
    let t = e.target;
    if (!this.disposed && this.offer.page?.viewer.catalog != null && t?.assetName != null) {
      this.catalog?.setImageFromAsset(this.targetIcon, t.assetName, null);
    }
  }, "onPreviewImageReady");
};

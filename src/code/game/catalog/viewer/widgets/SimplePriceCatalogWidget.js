var SimplePriceCatalogWidget = class extends CatalogWidget {
  constructor(t, r) {
    super(t);
    this._catalog = r;
  }
  static {
    __name(this, "SimplePriceCatalogWidget");
  }
  _priceOnProductWindow = null;
  dispose() {
    if (!this.disposed) {
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
      this._catalog = null;
      this._priceOnProductWindow = null;
      super.dispose();
    }
  }
  init() {
    return super.init()
      ? (this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct), true)
      : false;
  }
  onSelectProduct = __name((t) => {
    let r = this._window?.findChildByName("fake_productimage") ?? null;
    if (!(this._catalog?.utils == null || this._window == null)) {
      this._priceOnProductWindow = this._catalog.utils.showPriceOnProduct(
        t.offer,
        this._window,
        this._priceOnProductWindow,
        r,
        0,
        true,
        0,
      );
    }
  }, "onSelectProduct");
};

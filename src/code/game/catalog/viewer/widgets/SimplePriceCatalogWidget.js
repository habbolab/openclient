var SimplePriceCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
    this._catalog = catalog;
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
  onSelectProduct = __name((event) => {
    let fakeProductimage = this._window?.findChildByName("fake_productimage") ?? null;
    if (!(this._catalog?.utils == null || this._window == null)) {
      this._priceOnProductWindow = this._catalog.utils.showPriceOnProduct(
        event.offer,
        this._window,
        this._priceOnProductWindow,
        fakeProductimage,
        0,
        true,
        0,
      );
    }
  }, "onSelectProduct");
};

var SoldLtdItemsCatalogWidget = class extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
    this._catalog = catalog;
  }
  static {
    __name(this, "SoldLtdItemsCatalogWidget");
  }
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    this._catalog = null;
    super.dispose();
  }
  init() {
    return super.init()
      ? (this.attachWidgetView(CatalogWidgetEnum.SOLD_LIMITED_ITEMS),
        this.window != null && (this.window.visible = false),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct),
        true)
      : false;
  }
  onPreviewProduct = __name((t) => {
    if (t.offer?.product == null) return;
    if (this.page?.mode === CatalogPage.MODE_SEARCH) {
      let nodesByOfferId = this._catalog?.currentCatalogNavigator?.getNodesByOfferId(t.offer.offerId) ?? [];
      for (let s of nodesByOfferId)
        if (s.pageName.indexOf(CatalogPageName.CATALOG_PAGE_SOLD_RARES) > -1) {
          if (this.window != null) {
            this.window.visible = true;
          }
          this.events?.dispatchEvent?.(new CatalogWidgetToggleEvent(CatalogWidgetEnum.PURCHASE, false));
          return;
        }
    }
    if (this.page?.layoutCode === "sold_ltd_items") {
      if (this.window != null) {
        this.window.visible = true;
      }
      this.events?.dispatchEvent?.(new CatalogWidgetToggleEvent(CatalogWidgetEnum.PURCHASE, false));
      return;
    }
    let r = t.offer.product.isUniqueLimitedItem && t.offer.product.uniqueLimitedItemsLeft === 0;
    if (this.window != null) {
      this.window.visible = r;
    }
    this.events?.dispatchEvent?.(new CatalogWidgetToggleEvent(CatalogWidgetEnum.PURCHASE, !r));
  }, "onPreviewProduct");
};

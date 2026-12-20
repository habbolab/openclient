var SoldLtdItemsCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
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
  onPreviewProduct = __name((event) => {
    if (event.offer?.product == null) return;
    if (this.page?.mode === CatalogPage.MODE_SEARCH) {
      let nodesByOfferId = this._catalog?.currentCatalogNavigator?.getNodesByOfferId(event.offer.offerId) ?? [];
      for (let node of nodesByOfferId)
        if (node.pageName.indexOf(CatalogPageName.CATALOG_PAGE_SOLD_RARES) > -1) {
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
    let soldOut = event.offer.product.isUniqueLimitedItem && event.offer.product.uniqueLimitedItemsLeft === 0;
    if (this.window != null) {
      this.window.visible = soldOut;
    }
    this.events?.dispatchEvent?.(new CatalogWidgetToggleEvent(CatalogWidgetEnum.PURCHASE, !soldOut));
  }, "onPreviewProduct");
};

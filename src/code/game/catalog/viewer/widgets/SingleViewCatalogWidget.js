var SingleViewCatalogWidget = class extends ProductViewCatalogWidget {
  static {
    __name(this, "SingleViewCatalogWidget");
  }
  constructor(window, catalog) {
    super(window, catalog);
  }
  init() {
    return super.init()
      ? (this.events?.addEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized), true)
      : false;
  }
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
    super.dispose();
  }
  onWidgetsInitialized = __name((event) => {
    if (!((this.page?.offers.length ?? 0) === 0 || this.page == null)) {
      this.events?.dispatchEvent?.(new SelectProductEvent(this.page.offers[0]));
    }
  }, "onWidgetsInitialized");
};

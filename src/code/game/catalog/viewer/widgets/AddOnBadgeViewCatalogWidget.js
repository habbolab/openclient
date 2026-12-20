var AddOnBadgeViewCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "AddOnBadgeViewCatalogWidget");
  }
  constructor(window) {
    super(window);
  }
  init() {
    return super.init()
      ? (this.attachWidgetView(CatalogWidgetEnum.ADDON_BADGE_VIEW),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct),
        true)
      : false;
  }
  dispose() {
    if (!this.disposed) {
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
    }
    super.dispose();
  }
  onSelectProduct = __name((event) => {
    if (this.disposed || !event.offer.badgeCode) return;
    let widget = this._window?.findChildByName("badge")?.widget;
    if (widget != null) {
      widget.badgeId = event.offer.badgeCode;
    }
  }, "onSelectProduct");
};

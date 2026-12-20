var CatalogWidgetPurchaseOverrideEvent = class extends CatalogWidgetEvent {
  constructor(callback, r = false, a = false) {
    super(CatalogWidgetEventEnum.PURCHASE_OVERRIDE, r, a);
    this._callback = callback;
  }
  static {
    __name(this, "CatalogWidgetPurchaseOverrideEvent");
  }
  get callback() {
    return this._callback;
  }
};

var CatalogWidgetPurchaseOverrideEvent = class extends CatalogWidgetEvent {
  constructor(t, r = false, a = false) {
    super(CatalogWidgetEventEnum.PURCHASE_OVERRIDE, r, a);
    this._callback = t;
  }
  static {
    __name(this, "CatalogWidgetPurchaseOverrideEvent");
  }
  get callback() {
    return this._callback;
  }
};

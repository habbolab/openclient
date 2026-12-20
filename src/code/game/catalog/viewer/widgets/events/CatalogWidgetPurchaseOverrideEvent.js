var CatalogWidgetPurchaseOverrideEvent = class extends CatalogWidgetEvent {
  constructor(callback, bubbles = false, cancelable = false) {
    super(CatalogWidgetEventEnum.PURCHASE_OVERRIDE, bubbles, cancelable);
    this._callback = callback;
  }
  static {
    __name(this, "CatalogWidgetPurchaseOverrideEvent");
  }
  get callback() {
    return this._callback;
  }
};

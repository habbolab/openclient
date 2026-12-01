var CatalogWidgetInitPurchaseEvent = class extends CatalogWidgetEvent {
  constructor(t = true, r = null, a = false, s = false) {
    super(CatalogWidgetEventEnum.INIT_PURCHASE, a, s);
    this._enableBuyAsGift = t;
    this._userName = r;
  }
  static {
    __name(this, "CatalogWidgetInitPurchaseEvent");
  }
  get enableBuyAsGift() {
    return this._enableBuyAsGift;
  }
  get userName() {
    return this._userName;
  }
};

var CatalogWidgetInitPurchaseEvent = class extends CatalogWidgetEvent {
  constructor(enableBuyAsGift = true, userName = null, a = false, s = false) {
    super(CatalogWidgetEventEnum.INIT_PURCHASE, a, s);
    this._enableBuyAsGift = enableBuyAsGift;
    this._userName = userName;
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

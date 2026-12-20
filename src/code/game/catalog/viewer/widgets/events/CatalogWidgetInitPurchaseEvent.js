var CatalogWidgetInitPurchaseEvent = class extends CatalogWidgetEvent {
  constructor(enableBuyAsGift = true, userName = null, bubbles = false, cancelable = false) {
    super(CatalogWidgetEventEnum.INIT_PURCHASE, bubbles, cancelable);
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

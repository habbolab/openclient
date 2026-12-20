var CatalogFurniPurchaseEvent = class CatalogFurniPurchaseEvent extends FlashEvent {
  static {
    __name(this, "CatalogFurniPurchaseEvent");
  }
  static CATALOG_FURNI_PURCHASE = "CATALOG_FURNI_PURCHASE";
  _localizationId;
  constructor(localizationId, bubbles = false, cancelable = false) {
    super(CatalogFurniPurchaseEvent.CATALOG_FURNI_PURCHASE, bubbles, cancelable);
    this._localizationId = localizationId;
  }
  get localizationId() {
    return this._localizationId;
  }
};

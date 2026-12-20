var CatalogFurniPurchaseEvent = class CatalogFurniPurchaseEvent extends FlashEvent {
  static {
    __name(this, "CatalogFurniPurchaseEvent");
  }
  static CATALOG_FURNI_PURCHASE = "CATALOG_FURNI_PURCHASE";
  _localizationId;
  constructor(localizationId, t = false, r = false) {
    super(CatalogFurniPurchaseEvent.CATALOG_FURNI_PURCHASE, t, r);
    this._localizationId = localizationId;
  }
  get localizationId() {
    return this._localizationId;
  }
};

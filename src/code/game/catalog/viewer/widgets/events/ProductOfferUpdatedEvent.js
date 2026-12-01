var ProductOfferUpdatedEvent = class extends CatalogWidgetEvent {
  constructor(t, r = false, a = false) {
    super(CatalogWidgetEventEnum.PRODUCT_OFFER_UPDATED, r, a);
    this._offer = t;
  }
  static {
    __name(this, "ProductOfferUpdatedEvent");
  }
  get offer() {
    return this._offer;
  }
};

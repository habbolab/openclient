var ProductOfferUpdatedEvent = class extends CatalogWidgetEvent {
  constructor(offer, r = false, a = false) {
    super(CatalogWidgetEventEnum.PRODUCT_OFFER_UPDATED, r, a);
    this._offer = offer;
  }
  static {
    __name(this, "ProductOfferUpdatedEvent");
  }
  get offer() {
    return this._offer;
  }
};

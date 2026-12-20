var ProductOfferUpdatedEvent = class extends CatalogWidgetEvent {
  constructor(offer, bubbles = false, cancelable = false) {
    super(CatalogWidgetEventEnum.PRODUCT_OFFER_UPDATED, bubbles, cancelable);
    this._offer = offer;
  }
  static {
    __name(this, "ProductOfferUpdatedEvent");
  }
  get offer() {
    return this._offer;
  }
};

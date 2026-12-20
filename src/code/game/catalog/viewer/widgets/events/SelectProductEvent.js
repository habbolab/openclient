var SelectProductEvent = class extends CatalogWidgetEvent {
  constructor(offer, bubbles = false, cancelable = false) {
    super(CatalogWidgetEventEnum.SELECT_PRODUCT, bubbles, cancelable);
    this._offer = offer;
  }
  static {
    __name(this, "SelectProductEvent");
  }
  get offer() {
    return this._offer;
  }
};

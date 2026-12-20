var SelectProductEvent = class extends CatalogWidgetEvent {
  constructor(offer, r = false, a = false) {
    super(CatalogWidgetEventEnum.SELECT_PRODUCT, r, a);
    this._offer = offer;
  }
  static {
    __name(this, "SelectProductEvent");
  }
  get offer() {
    return this._offer;
  }
};

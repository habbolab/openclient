var SelectProductEvent = class extends CatalogWidgetEvent {
  constructor(t, r = false, a = false) {
    super(CatalogWidgetEventEnum.SELECT_PRODUCT, r, a);
    this._offer = t;
  }
  static {
    __name(this, "SelectProductEvent");
  }
  get offer() {
    return this._offer;
  }
};

var CatalogWidgetColourIndexEvent = class extends CatalogWidgetEvent {
  constructor(t, r = false, a = false) {
    super(CatalogWidgetEventEnum.COLOUR_INDEX, r, a);
    this._index = t;
  }
  static {
    __name(this, "CatalogWidgetColourIndexEvent");
  }
  get index() {
    return this._index;
  }
};

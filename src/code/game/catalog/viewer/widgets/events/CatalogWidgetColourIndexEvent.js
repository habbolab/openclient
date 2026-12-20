var CatalogWidgetColourIndexEvent = class extends CatalogWidgetEvent {
  constructor(index, r = false, a = false) {
    super(CatalogWidgetEventEnum.COLOUR_INDEX, r, a);
    this._index = index;
  }
  static {
    __name(this, "CatalogWidgetColourIndexEvent");
  }
  get index() {
    return this._index;
  }
};

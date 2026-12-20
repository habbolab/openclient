var CatalogWidgetColourIndexEvent = class extends CatalogWidgetEvent {
  constructor(index, bubbles = false, cancelable = false) {
    super(CatalogWidgetEventEnum.COLOUR_INDEX, bubbles, cancelable);
    this._index = index;
  }
  static {
    __name(this, "CatalogWidgetColourIndexEvent");
  }
  get index() {
    return this._index;
  }
};

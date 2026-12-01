var TextInputEvent = class extends CatalogWidgetEvent {
  constructor(t, r = false, a = false) {
    super(CatalogWidgetEventEnum.TEXT_INPUT, r, a);
    this._text = t;
  }
  static {
    __name(this, "TextInputEvent");
  }
  get text() {
    return this._text;
  }
};

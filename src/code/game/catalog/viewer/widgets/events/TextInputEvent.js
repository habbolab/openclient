var TextInputEvent = class extends CatalogWidgetEvent {
  constructor(text, r = false, a = false) {
    super(CatalogWidgetEventEnum.TEXT_INPUT, r, a);
    this._text = text;
  }
  static {
    __name(this, "TextInputEvent");
  }
  get text() {
    return this._text;
  }
};

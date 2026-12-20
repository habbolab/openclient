var TextInputEvent = class extends CatalogWidgetEvent {
  constructor(text, bubbles = false, cancelable = false) {
    super(CatalogWidgetEventEnum.TEXT_INPUT, bubbles, cancelable);
    this._text = text;
  }
  static {
    __name(this, "TextInputEvent");
  }
  get text() {
    return this._text;
  }
};

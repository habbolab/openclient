var CatalogWidgetShowWarningTextEvent = class extends CatalogWidgetEvent {
  constructor(text, bubbles = false, cancelable = false) {
    super(CatalogWidgetEventEnum.SHOW_WARNING_TEXT, bubbles, cancelable);
    this._text = text;
  }
  static {
    __name(this, "CatalogWidgetShowWarningTextEvent");
  }
  get text() {
    return this._text;
  }
};

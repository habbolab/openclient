var CatalogWidgetShowWarningTextEvent = class extends CatalogWidgetEvent {
  constructor(text, r = false, a = false) {
    super(CatalogWidgetEventEnum.SHOW_WARNING_TEXT, r, a);
    this._text = text;
  }
  static {
    __name(this, "CatalogWidgetShowWarningTextEvent");
  }
  get text() {
    return this._text;
  }
};

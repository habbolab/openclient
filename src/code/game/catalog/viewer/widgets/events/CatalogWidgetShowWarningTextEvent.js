var CatalogWidgetShowWarningTextEvent = class extends CatalogWidgetEvent {
  constructor(t, r = false, a = false) {
    super(CatalogWidgetEventEnum.SHOW_WARNING_TEXT, r, a);
    this._text = t;
  }
  static {
    __name(this, "CatalogWidgetShowWarningTextEvent");
  }
  get text() {
    return this._text;
  }
};

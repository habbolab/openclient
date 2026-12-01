var CatalogWidgetToggleEvent = class extends CatalogWidgetEvent {
  constructor(t, r, a = false, s = false) {
    super(CatalogWidgetEventEnum.TOGGLE, a, s);
    this._widgetId = t;
    this._enabled = r;
  }
  static {
    __name(this, "CatalogWidgetToggleEvent");
  }
  get widgetId() {
    return this._widgetId;
  }
  get enabled() {
    return this._enabled;
  }
};

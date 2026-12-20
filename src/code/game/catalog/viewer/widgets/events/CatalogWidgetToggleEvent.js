var CatalogWidgetToggleEvent = class extends CatalogWidgetEvent {
  constructor(widgetId, enabled, a = false, s = false) {
    super(CatalogWidgetEventEnum.TOGGLE, a, s);
    this._widgetId = widgetId;
    this._enabled = enabled;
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

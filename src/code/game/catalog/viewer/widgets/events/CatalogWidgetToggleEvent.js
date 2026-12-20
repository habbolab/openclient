var CatalogWidgetToggleEvent = class extends CatalogWidgetEvent {
  constructor(widgetId, enabled, bubbles = false, cancelable = false) {
    super(CatalogWidgetEventEnum.TOGGLE, bubbles, cancelable);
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

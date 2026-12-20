var SetExtraPurchaseParameterEvent = class extends CatalogWidgetEvent {
  constructor(parameter, bubbles = false, cancelable = false) {
    super(CatalogWidgetEventEnum.SET_EXTRA_PARAMETER, bubbles, cancelable);
    this._parameter = parameter;
  }
  static {
    __name(this, "SetExtraPurchaseParameterEvent");
  }
  get parameter() {
    return this._parameter;
  }
};

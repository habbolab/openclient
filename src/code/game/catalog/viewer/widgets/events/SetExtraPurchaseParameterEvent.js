var SetExtraPurchaseParameterEvent = class extends CatalogWidgetEvent {
  constructor(parameter, r = false, a = false) {
    super(CatalogWidgetEventEnum.SET_EXTRA_PARAMETER, r, a);
    this._parameter = parameter;
  }
  static {
    __name(this, "SetExtraPurchaseParameterEvent");
  }
  get parameter() {
    return this._parameter;
  }
};

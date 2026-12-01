var SetExtraPurchaseParameterEvent = class extends CatalogWidgetEvent {
  constructor(t, r = false, a = false) {
    super(CatalogWidgetEventEnum.SET_EXTRA_PARAMETER, r, a);
    this._parameter = t;
  }
  static {
    __name(this, "SetExtraPurchaseParameterEvent");
  }
  get parameter() {
    return this._parameter;
  }
};

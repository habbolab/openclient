var CatalogWidgetApproveNameResultEvent = class extends CatalogWidgetEvent {
  constructor(t, r, a = false, s = false) {
    super(CatalogWidgetEventEnum.APPROVE_NAME_RESULT, a, s);
    this._result = t;
    this._nameValidationInfo = r;
  }
  static {
    __name(this, "CatalogWidgetApproveNameResultEvent");
  }
  get result() {
    return this._result;
  }
  get nameValidationInfo() {
    return this._nameValidationInfo;
  }
};

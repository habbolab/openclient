var CatalogWidgetApproveNameResultEvent = class extends CatalogWidgetEvent {
  constructor(result, nameValidationInfo, a = false, s = false) {
    super(CatalogWidgetEventEnum.APPROVE_NAME_RESULT, a, s);
    this._result = result;
    this._nameValidationInfo = nameValidationInfo;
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

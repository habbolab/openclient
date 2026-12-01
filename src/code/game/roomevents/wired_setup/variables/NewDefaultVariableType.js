var NewDefaultVariableType = class extends DefaultElement {
  static {
    __name(this, "NewDefaultVariableType");
  }
  _initialVariableName = "";
  static isVariableStored(e) {
    return e === VariableAvailabilityType.PERMANENT_SHARED || e === VariableAvailabilityType.PERMANENT;
  }
  set initialVariableName(e) {
    this._initialVariableName = e;
    if (this.variableNameSection != null) {
      this.variableNameSection.variableName = e;
    }
  }
  get initialVariableName() {
    return this._initialVariableName;
  }
  variableType() {
    return 0;
  }
  get variableNameSection() {
    return null;
  }
};

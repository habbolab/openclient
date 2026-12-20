var NewDefaultVariableType = class extends DefaultElement {
  static {
    __name(this, "NewDefaultVariableType");
  }
  _initialVariableName = "";
  static isVariableStored(availability) {
    return (
      availability === VariableAvailabilityType.PERMANENT_SHARED || availability === VariableAvailabilityType.PERMANENT
    );
  }
  set initialVariableName(initialVariableName) {
    this._initialVariableName = initialVariableName;
    if (this.variableNameSection != null) {
      this.variableNameSection.variableName = initialVariableName;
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

var GlobalVariable = class extends NewDefaultVariableType {
  static {
    __name(this, "GlobalVariable");
  }
  _variableName = null;
  _availabilityGroup = null;
  _currentValue = null;
  get code() {
    return VariableCodes.GLOBAL_VARIABLE;
  }
  readIntParamsFromForm() {
    return [this._availabilityGroup.selected];
  }
  onEditStart(e) {
    super.onEditStart(e);
    this._availabilityGroup.selected = e.intParams[0] ?? 1;
    this.initialVariableName = e.stringParam;
    let t = e.wiredContext.globalVariableInfo.value;
    this.roomEvents.localization.registerParameter(
      "wiredfurni.params.variables.inspection.current_value",
      "value",
      `${t}`,
    );
  }
  readStringParamFromForm() {
    return this._variableName.variableName;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._variableName = e.createVariableNameSection();
    this._currentValue = e.createText(this.l("variables.inspection.current_value"));
    let a = e.createSection(this.l("variables.inspection"), this._currentValue);
    this._availabilityGroup = e.createRadioGroup([
      new RadioButtonParam(1, this.l("variables.availability.1")),
      new RadioButtonParam(10, this.l("variables.availability.10")),
      new RadioButtonParam(11, this.l("variables.availability.11")),
    ]);
    let s = e.createSection(this.l("variables.availability"), this._availabilityGroup);
    r.addElements(this._variableName, a, s);
  }
  variableType() {
    return WiredVariableTarget.GLOBAL;
  }
  get variableNameSection() {
    return this._variableName;
  }
};

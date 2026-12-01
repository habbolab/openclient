var UserVariable = class extends NewDefaultVariableType {
  static {
    __name(this, "UserVariable");
  }
  _initialAvailability = -1;
  _variableName = null;
  _availabilityGroup = null;
  _hasValueCheckbox = null;
  get code() {
    return VariableCodes.USER_VARIABLE;
  }
  readIntParamsFromForm() {
    return [this._availabilityGroup.selected, this._hasValueCheckbox.get(0).selected ? 1 : 0];
  }
  onEditStart(e) {
    super.onEditStart(e);
    let t = e.intParams[0] ?? 0;
    this._hasValueCheckbox.get(0).selected = e.intParams[1] !== 0;
    this._initialAvailability = t;
    this._availabilityGroup.selected = t;
    this.initialVariableName = e.stringParam;
  }
  readStringParamFromForm() {
    return this._variableName.variableName;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._variableName = e.createVariableNameSection();
    this._hasValueCheckbox = e.createCheckboxGroup([new CheckboxOptionParam(this.l("variables.settings.has_value"))]);
    let a = e.createSection(this.l("variables.settings"), this._hasValueCheckbox);
    this._availabilityGroup = e.createRadioGroup([
      new RadioButtonParam(0, this.l("variables.availability.0")),
      new RadioButtonParam(10, this.l("variables.availability.10")),
      new RadioButtonParam(11, this.l("variables.availability.11")),
    ]);
    let s = e.createSection(this.l("variables.availability"), this._availabilityGroup);
    r.addElements(this._variableName, a, s);
  }
  get requireConfirmation() {
    return NewDefaultVariableType.isVariableStored(this._initialAvailability) &&
      !NewDefaultVariableType.isVariableStored(this._availabilityGroup.selected)
      ? {
          title: "${wiredfurni.variables.availability_change.title}",
          body: "${wiredfurni.variables.availability_change.body}",
        }
      : null;
  }
  variableType() {
    return WiredVariableTarget.USER;
  }
  get variableNameSection() {
    return this._variableName;
  }
};

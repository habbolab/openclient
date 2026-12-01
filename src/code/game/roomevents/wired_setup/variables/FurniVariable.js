var FurniVariable = class extends NewDefaultVariableType {
  static {
    __name(this, "FurniVariable");
  }
  _variableName = null;
  _availabilityGroup = null;
  _hasValueCheckbox = null;
  get code() {
    return VariableCodes.FURNI_VARIABLE;
  }
  readIntParamsFromForm() {
    return [this._hasValueCheckbox.get(0).selected ? 1 : 0, this._availabilityGroup.selected];
  }
  onEditStart(e) {
    super.onEditStart(e);
    this._hasValueCheckbox.get(0).selected = e.intParams[0] !== 0;
    this._availabilityGroup.selected = e.intParams[1] ?? 1;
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
      new RadioButtonParam(1, this.l("variables.availability.1")),
      new RadioButtonParam(10, this.l("variables.availability.10")),
    ]);
    let s = e.createSection(this.l("variables.availability"), this._availabilityGroup);
    r.addElements(this._variableName, a, s);
  }
  variableType() {
    return WiredVariableTarget.FURNI;
  }
  get variableNameSection() {
    return this._variableName;
  }
};

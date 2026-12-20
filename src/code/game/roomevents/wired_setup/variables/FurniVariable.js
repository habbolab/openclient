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
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    this._hasValueCheckbox.get(0).selected = triggerable.intParams[0] !== 0;
    this._availabilityGroup.selected = triggerable.intParams[1] ?? 1;
    this.initialVariableName = triggerable.stringParam;
  }
  readStringParamFromForm() {
    return this._variableName.variableName;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._variableName = presetManager.createVariableNameSection();
    this._hasValueCheckbox = presetManager.createCheckboxGroup([
      new CheckboxOptionParam(this.l("variables.settings.has_value")),
    ]);
    let section = presetManager.createSection(this.l("variables.settings"), this._hasValueCheckbox);
    this._availabilityGroup = presetManager.createRadioGroup([
      new RadioButtonParam(1, this.l("variables.availability.1")),
      new RadioButtonParam(10, this.l("variables.availability.10")),
    ]);
    let availabilitySection = presetManager.createSection(this.l("variables.availability"), this._availabilityGroup);
    wiredUIBuilder.addElements(this._variableName, section, availabilitySection);
  }
  variableType() {
    return WiredVariableTarget.FURNI;
  }
  get variableNameSection() {
    return this._variableName;
  }
};

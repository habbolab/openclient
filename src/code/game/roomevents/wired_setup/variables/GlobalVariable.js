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
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    this._availabilityGroup.selected = triggerable.intParams[0] ?? 1;
    this.initialVariableName = triggerable.stringParam;
    let value = triggerable.wiredContext.globalVariableInfo.value;
    this.roomEvents.localization.registerParameter(
      "wiredfurni.params.variables.inspection.current_value",
      "value",
      `${value}`,
    );
  }
  readStringParamFromForm() {
    return this._variableName.variableName;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._variableName = presetManager.createVariableNameSection();
    this._currentValue = presetManager.createText(this.l("variables.inspection.current_value"));
    let section = presetManager.createSection(this.l("variables.inspection"), this._currentValue);
    this._availabilityGroup = presetManager.createRadioGroup([
      new RadioButtonParam(1, this.l("variables.availability.1")),
      new RadioButtonParam(10, this.l("variables.availability.10")),
      new RadioButtonParam(11, this.l("variables.availability.11")),
    ]);
    let availabilitySection = presetManager.createSection(this.l("variables.availability"), this._availabilityGroup);
    wiredUIBuilder.addElements(this._variableName, section, availabilitySection);
  }
  variableType() {
    return WiredVariableTarget.GLOBAL;
  }
  get variableNameSection() {
    return this._variableName;
  }
};

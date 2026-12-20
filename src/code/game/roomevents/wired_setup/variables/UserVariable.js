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
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    let availability = triggerable.intParams[0] ?? 0;
    this._hasValueCheckbox.get(0).selected = triggerable.intParams[1] !== 0;
    this._initialAvailability = availability;
    this._availabilityGroup.selected = availability;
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
      new RadioButtonParam(0, this.l("variables.availability.0")),
      new RadioButtonParam(10, this.l("variables.availability.10")),
      new RadioButtonParam(11, this.l("variables.availability.11")),
    ]);
    let availabilitySection = presetManager.createSection(this.l("variables.availability"), this._availabilityGroup);
    wiredUIBuilder.addElements(this._variableName, section, availabilitySection);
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

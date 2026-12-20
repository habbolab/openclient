var ContextVariable = class extends NewDefaultVariableType {
  static {
    __name(this, "ContextVariable");
  }
  _variableName = null;
  _hasValueCheckbox = null;
  get code() {
    return VariableCodes.CONTEXT_VARIABLE;
  }
  readIntParamsFromForm() {
    return [this._hasValueCheckbox.get(0).selected ? 1 : 0];
  }
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    this._hasValueCheckbox.get(0).selected = triggerable.intParams[0] !== 0;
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
    wiredUIBuilder.addElements(this._variableName, section);
  }
  variableType() {
    return WiredVariableTarget.CONTEXT;
  }
  get variableNameSection() {
    return this._variableName;
  }
};

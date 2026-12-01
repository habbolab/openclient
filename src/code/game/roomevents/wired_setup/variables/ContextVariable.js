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
  onEditStart(e) {
    super.onEditStart(e);
    this._hasValueCheckbox.get(0).selected = e.intParams[0] !== 0;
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
    r.addElements(this._variableName, a);
  }
  variableType() {
    return WiredVariableTarget.CONTEXT;
  }
  get variableNameSection() {
    return this._variableName;
  }
};

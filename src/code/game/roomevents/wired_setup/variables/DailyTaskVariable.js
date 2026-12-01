var DailyTaskVariable = class DailyTaskVariable extends NewDefaultVariableType {
  static {
    __name(this, "DailyTaskVariable");
  }
  static STRING_PARAM_SPLITTER = "	";
  _variableName = null;
  _dailyTaskNameInput = null;
  get code() {
    return VariableCodes.DAILY_TASK_VARIABLE;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._variableName = e.createVariableNameSection();
    this._dailyTaskNameInput = e.createTextInput(new TextInputParam("", 100, "1234.."));
    let a = e.createSection("${wiredfurni.params.variables.daily_task_name}", this._dailyTaskNameInput);
    r.addElements(this._variableName, a);
  }
  readStringParamFromForm() {
    return this._variableName.variableName + DailyTaskVariable.STRING_PARAM_SPLITTER + this._dailyTaskNameInput.text;
  }
  onEditStart(e) {
    let t = e.stringParam.split(DailyTaskVariable.STRING_PARAM_SPLITTER);
    this.initialVariableName = t.length > 0 ? t[0] : "";
    this._dailyTaskNameInput.text = t.length > 1 ? t[1] : "";
  }
  get variableNameSection() {
    return this._variableName;
  }
  variableType() {
    return WiredVariableTarget.USER;
  }
};

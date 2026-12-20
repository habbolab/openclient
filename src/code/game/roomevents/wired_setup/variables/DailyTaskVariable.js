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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._variableName = presetManager.createVariableNameSection();
    this._dailyTaskNameInput = presetManager.createTextInput(new TextInputParam("", 100, "1234.."));
    let section = presetManager.createSection(
      "${wiredfurni.params.variables.daily_task_name}",
      this._dailyTaskNameInput,
    );
    wiredUIBuilder.addElements(this._variableName, section);
  }
  readStringParamFromForm() {
    return this._variableName.variableName + DailyTaskVariable.STRING_PARAM_SPLITTER + this._dailyTaskNameInput.text;
  }
  onEditStart(triggerable) {
    let t = triggerable.stringParam.split(DailyTaskVariable.STRING_PARAM_SPLITTER);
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

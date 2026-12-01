var QuestVariable = class QuestVariable extends NewDefaultVariableType {
  static {
    __name(this, "QuestVariable");
  }
  static STRING_PARAM_SPLITTER = "	";
  _variableName = null;
  _questName = null;
  get code() {
    return VariableCodes.QUEST_VARIABLE;
  }
  onEditStart(e) {
    super.onEditStart(e);
    let t = e.stringParam.split(QuestVariable.STRING_PARAM_SPLITTER);
    this.initialVariableName = t.length > 0 ? t[0] : "";
    this._questName.text = t.length > 1 ? t[1] : "";
  }
  readStringParamFromForm() {
    return this._variableName.variableName + QuestVariable.STRING_PARAM_SPLITTER + this._questName.text;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._variableName = e.createVariableNameSection();
    this._questName = e.createTextInput(new TextInputParam("", 500));
    let a = e.createSection(this.l("variables.quest_name"), this._questName);
    r.addElements(this._variableName, a);
  }
  variableType() {
    return WiredVariableTarget.USER;
  }
  get variableNameSection() {
    return this._variableName;
  }
};

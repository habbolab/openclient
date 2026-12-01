var QuestChainVariable = class QuestChainVariable extends NewDefaultVariableType {
  static {
    __name(this, "QuestChainVariable");
  }
  static STRING_PARAM_SPLITTER = "	";
  _variableName = null;
  _questChainName = null;
  get code() {
    return VariableCodes.QUEST_CHAIN_VARIABLE;
  }
  onEditStart(e) {
    super.onEditStart(e);
    let t = e.stringParam.split(QuestChainVariable.STRING_PARAM_SPLITTER);
    this.initialVariableName = t.length > 0 ? t[0] : "";
    this._questChainName.text = t.length > 1 ? t[1] : "";
  }
  readStringParamFromForm() {
    return this._variableName.variableName + QuestChainVariable.STRING_PARAM_SPLITTER + this._questChainName.text;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._variableName = e.createVariableNameSection();
    this._questChainName = e.createTextInput(new TextInputParam("", 500));
    let a = e.createSection(this.l("variables.quest_chain_name"), this._questChainName);
    r.addElements(this._variableName, a);
  }
  variableType() {
    return WiredVariableTarget.USER;
  }
  get variableNameSection() {
    return this._variableName;
  }
};

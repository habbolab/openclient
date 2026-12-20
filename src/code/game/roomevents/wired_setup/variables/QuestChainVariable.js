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
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    let nameParts = triggerable.stringParam.split(QuestChainVariable.STRING_PARAM_SPLITTER);
    this.initialVariableName = nameParts.length > 0 ? nameParts[0] : "";
    this._questChainName.text = nameParts.length > 1 ? nameParts[1] : "";
  }
  readStringParamFromForm() {
    return this._variableName.variableName + QuestChainVariable.STRING_PARAM_SPLITTER + this._questChainName.text;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._variableName = presetManager.createVariableNameSection();
    this._questChainName = presetManager.createTextInput(new TextInputParam("", 500));
    let section = presetManager.createSection(this.l("variables.quest_chain_name"), this._questChainName);
    wiredUIBuilder.addElements(this._variableName, section);
  }
  variableType() {
    return WiredVariableTarget.USER;
  }
  get variableNameSection() {
    return this._variableName;
  }
};

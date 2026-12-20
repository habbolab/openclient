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
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    let nameParts = triggerable.stringParam.split(QuestVariable.STRING_PARAM_SPLITTER);
    this.initialVariableName = nameParts.length > 0 ? nameParts[0] : "";
    this._questName.text = nameParts.length > 1 ? nameParts[1] : "";
  }
  readStringParamFromForm() {
    return this._variableName.variableName + QuestVariable.STRING_PARAM_SPLITTER + this._questName.text;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._variableName = presetManager.createVariableNameSection();
    this._questName = presetManager.createTextInput(new TextInputParam("", 500));
    let section = presetManager.createSection(this.l("variables.quest_name"), this._questName);
    wiredUIBuilder.addElements(this._variableName, section);
  }
  variableType() {
    return WiredVariableTarget.USER;
  }
  get variableNameSection() {
    return this._variableName;
  }
};

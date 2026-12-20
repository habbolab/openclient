var TriggererMatches = class extends DefaultConditionType {
  static {
    __name(this, "TriggererMatches");
  }
  _userTypeGroup = null;
  _pickTriggererGroup = null;
  _avatarNameInput = null;
  get code() {
    return ConditionCodes.TRIGGERER_MATCHES;
  }
  get negativeCode() {
    return ConditionCodes.NOT_TRIGGERER_MATCHES;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._userTypeGroup = presetManager.createRadioGroup([
      new RadioButtonParam(1, this.l("usertype.1")),
      new RadioButtonParam(2, this.l("usertype.2")),
      new RadioButtonParam(4, this.l("usertype.4")),
    ]);
    this._avatarNameInput = presetManager.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.avatarname")),
    );
    this._pickTriggererGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("anyavatar")),
      new RadioButtonParam(1, this.l("certainavatar"), null, this._avatarNameInput),
    ]);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("usertype"), this._userTypeGroup),
      presetManager.createSection(this.l("picktriggerer"), this._pickTriggererGroup),
    );
  }
  onEditStart(triggerable) {
    this._userTypeGroup.selected = triggerable.intParams[0];
    if (triggerable.stringParam !== "") {
      this._pickTriggererGroup.selected = 1;
      this._avatarNameInput.text = triggerable.stringParam;
    } else {
      this._pickTriggererGroup.selected = 0;
      this._avatarNameInput.text = "";
    }
  }
  readIntParamsFromForm() {
    return [this._userTypeGroup.selected];
  }
  readStringParamFromForm() {
    return this._pickTriggererGroup.selected === 1 ? this._avatarNameInput.text : "";
  }
  userSelectionTitle(selectionIndex) {
    return `wiredfurni.params.sources.users.title.match.${selectionIndex}`;
  }
};

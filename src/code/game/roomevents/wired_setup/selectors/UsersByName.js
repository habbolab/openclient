var UsersByName = class extends DefaultSelectorType {
  static {
    __name(this, "UsersByName");
  }
  _namesTextArea = null;
  get code() {
    return SelectorCodes.USERS_BY_NAME;
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  readStringParamFromForm() {
    return this._namesTextArea.text.replace(/\n\r/g, "	").replace(/\r/g, "	").replace(/\n/g, "	");
  }
  onEditStart(triggerable) {
    this._namesTextArea.text = triggerable.stringParam.replace(/\t/g, "\r");
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._namesTextArea = presetManager.createTextArea(new TextAreaParam(140, -1, 20, -1, 1e3));
    let section = presetManager.createSection("${wiredfurni.params.enter_names}", this._namesTextArea);
    wiredUIBuilder.addElements(section);
  }
};

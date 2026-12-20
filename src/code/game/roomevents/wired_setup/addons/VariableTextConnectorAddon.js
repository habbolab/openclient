var VariableTextConnectorAddon = class extends DefaultAddonType {
  static {
    __name(this, "VariableTextConnectorAddon");
  }
  _textInput = null;
  get code() {
    return AddonCodes.VARIABLE_TEXT_CONVERTER;
  }
  onEditStart(triggerable) {
    this._textInput.text = triggerable.stringParam;
  }
  readStringParamFromForm() {
    return this._textInput.text;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._textInput = presetManager.createTextArea(
      new TextAreaParam(100, -1, 30, -1, 1e3, "", this.l("variables.connect_text.caption")),
    );
    let section = presetManager.createSection(this.l("variables.connect_text.title"), this._textInput);
    wiredUIBuilder.addElements(section);
  }
};

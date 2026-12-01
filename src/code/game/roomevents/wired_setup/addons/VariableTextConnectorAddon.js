var VariableTextConnectorAddon = class extends DefaultAddonType {
  static {
    __name(this, "VariableTextConnectorAddon");
  }
  _textInput = null;
  get code() {
    return AddonCodes.VARIABLE_TEXT_CONVERTER;
  }
  onEditStart(e) {
    this._textInput.text = e.stringParam;
  }
  readStringParamFromForm() {
    return this._textInput.text;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._textInput = e.createTextArea(
      new TextAreaParam(100, -1, 30, -1, 1e3, "", this.l("variables.connect_text.caption")),
    );
    let a = e.createSection(this.l("variables.connect_text.title"), this._textInput);
    r.addElements(a);
  }
};

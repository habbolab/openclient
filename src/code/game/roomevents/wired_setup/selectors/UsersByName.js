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
  onEditStart(e) {
    this._namesTextArea.text = e.stringParam.replace(/\t/g, "\r");
  }
  buildInputs(e, t, r) {
    this._namesTextArea = e.createTextArea(new TextAreaParam(140, -1, 20, -1, 1e3));
    let a = e.createSection("${wiredfurni.params.enter_names}", this._namesTextArea);
    r.addElements(a);
  }
};

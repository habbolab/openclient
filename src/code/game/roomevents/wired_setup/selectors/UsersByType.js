var UsersByType = class extends DefaultSelectorType {
  static {
    __name(this, "UsersByType");
  }
  _userTypeGroup = null;
  get code() {
    return SelectorCodes.USERS_BY_TYPE;
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._userTypeGroup = presetManager.createRadioGroup([
      new RadioButtonParam(1, this.l("usertype.1")),
      new RadioButtonParam(2, this.l("usertype.2")),
      new RadioButtonParam(4, this.l("usertype.4")),
    ]);
    this._userTypeGroup.selected = 1;
    let section = presetManager.createSection(this.l("usertype"), this._userTypeGroup);
    wiredUIBuilder.addElements(section);
  }
  onEditStart(triggerable) {
    this._userTypeGroup.selected = triggerable.intParams[0];
  }
  readIntParamsFromForm() {
    return [this._userTypeGroup.selected];
  }
};

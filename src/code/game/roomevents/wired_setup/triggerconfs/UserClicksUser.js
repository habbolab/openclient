var UserClicksUser = class extends DefaultTriggerConf {
  static {
    __name(this, "UserClicksUser");
  }
  _options = null;
  get code() {
    return TriggerConfCodes.USER_CLICKS_USER;
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let checkboxOptions = [
      new CheckboxOptionParam(this.loc("wiredfurni.params.click_user.block_menu_open")),
      new CheckboxOptionParam(this.loc("wiredfurni.params.click_user.do_not_rotate")),
    ];
    let checkboxGroup = presetManager.createCheckboxGroup(checkboxOptions);
    let section = presetManager.createSection(this.loc("wiredfurni.params.click_user.settings"), checkboxGroup);
    wiredUIBuilder.addElements(section);
    this._options = checkboxGroup;
  }
  onEditStart(triggerable) {
    for (let i = 0; i < this._options.numCheckboxes; i += 1) this._options.get(i).selected = triggerable.getBoolean(i);
  }
  readIntParamsFromForm() {
    let params = [];
    for (let i = 0; i < this._options.numCheckboxes; i += 1) params.push(this._options.get(i).selected ? 1 : 0);
    return params;
  }
};

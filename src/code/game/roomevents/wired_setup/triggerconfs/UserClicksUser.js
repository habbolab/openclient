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
  buildInputs(e, t, r) {
    let a = [
      new CheckboxOptionParam(this.loc("wiredfurni.params.click_user.block_menu_open")),
      new CheckboxOptionParam(this.loc("wiredfurni.params.click_user.do_not_rotate")),
    ];
    let s = e.createCheckboxGroup(a);
    let o = e.createSection(this.loc("wiredfurni.params.click_user.settings"), s);
    r.addElements(o);
    this._options = s;
  }
  onEditStart(e) {
    for (let t = 0; t < this._options.numCheckboxes; t += 1) this._options.get(t).selected = e.getBoolean(t);
  }
  readIntParamsFromForm() {
    let e = [];
    for (let t = 0; t < this._options.numCheckboxes; t += 1) e.push(this._options.get(t).selected ? 1 : 0);
    return e;
  }
};

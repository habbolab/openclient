var FurnisHaveAvatars = class extends DefaultConditionType {
  static {
    __name(this, "FurnisHaveAvatars");
  }
  _requireAllGroup = null;
  get code() {
    return ConditionCodes.FURNIS_HAVE_AVATARS;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._requireAllGroup = e.createRadioGroup([
      new RadioButtonParam(0, this.l("requireall.2")),
      new RadioButtonParam(1, this.l("requireall.3")),
    ]);
    r.addElements(e.createSection(this.l("requireall"), this._requireAllGroup));
  }
  onEditStart(e) {
    this._requireAllGroup.selected = e.intParams[0];
  }
  readIntParamsFromForm() {
    return [this._requireAllGroup.selected];
  }
};

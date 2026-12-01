var FurnisHaveNoAvatars = class extends FurnisHaveAvatars {
  static {
    __name(this, "FurnisHaveNoAvatars");
  }
  get code() {
    return ConditionCodes.NOT_FURNIS_HAVE_AVATARS;
  }
  get inputMode() {
    return FurnisHaveAvatars.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._requireAllGroup = e.createRadioGroup([
      new RadioButtonParam(1, this.l("not_requireall.2")),
      new RadioButtonParam(0, this.l("not_requireall.3")),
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

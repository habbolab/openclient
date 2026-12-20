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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._requireAllGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("requireall.2")),
      new RadioButtonParam(1, this.l("requireall.3")),
    ]);
    wiredUIBuilder.addElements(presetManager.createSection(this.l("requireall"), this._requireAllGroup));
  }
  onEditStart(triggerable) {
    this._requireAllGroup.selected = triggerable.intParams[0];
  }
  readIntParamsFromForm() {
    return [this._requireAllGroup.selected];
  }
};

var HasStackedFurnis = class extends DefaultConditionType {
  static {
    __name(this, "HasStackedFurnis");
  }
  _requireAllGroup = null;
  get code() {
    return ConditionCodes.HAS_STACKED_FURNIS;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._requireAllGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("requireall.0")),
      new RadioButtonParam(1, this.l("requireall.1")),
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

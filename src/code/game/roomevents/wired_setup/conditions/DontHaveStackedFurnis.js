var DontHaveStackedFurnis = class extends DefaultConditionType {
  static {
    __name(this, "DontHaveStackedFurnis");
  }
  _requireAllGroup = null;
  get code() {
    return ConditionCodes.NOT_HAS_STACKED_FURNIS;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._requireAllGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("not_requireall.0")),
      new RadioButtonParam(1, this.l("not_requireall.1")),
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

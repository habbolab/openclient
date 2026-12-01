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
  buildInputs(e, t, r) {
    this._requireAllGroup = e.createRadioGroup([
      new RadioButtonParam(0, this.l("requireall.0")),
      new RadioButtonParam(1, this.l("requireall.1")),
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

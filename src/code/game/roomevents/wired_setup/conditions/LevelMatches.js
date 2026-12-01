var LevelMatches = class extends DefaultConditionType {
  static {
    __name(this, "LevelMatches");
  }
  _levelSlider = null;
  _comparisonGroup = null;
  get code() {
    return ConditionCodes.USER_LEVEL;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._levelSlider = e.createSliderSection(
      "wiredfurni.params.level_selection",
      "level",
      new SliderValueInteger(),
      1,
      30,
      1,
    );
    this._levelSlider.value = 1;
    this._comparisonGroup = e.createRadioGroup([
      new RadioButtonParam(0, this.l("comparison.0")),
      new RadioButtonParam(1, this.l("comparison.1")),
      new RadioButtonParam(2, this.l("comparison.2")),
    ]);
    r.addElements(this._levelSlider, e.createSection(this.l("comparison_selection"), this._comparisonGroup));
  }
  onEditStart(e) {
    this._levelSlider.value = e.intParams[0];
    this._comparisonGroup.selected = e.intParams[1];
  }
  readIntParamsFromForm() {
    return [this._levelSlider.value, this._comparisonGroup.selected];
  }
};

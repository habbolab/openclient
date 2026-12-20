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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._levelSlider = presetManager.createSliderSection(
      "wiredfurni.params.level_selection",
      "level",
      new SliderValueInteger(),
      1,
      30,
      1,
    );
    this._levelSlider.value = 1;
    this._comparisonGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("comparison.0")),
      new RadioButtonParam(1, this.l("comparison.1")),
      new RadioButtonParam(2, this.l("comparison.2")),
    ]);
    wiredUIBuilder.addElements(
      this._levelSlider,
      presetManager.createSection(this.l("comparison_selection"), this._comparisonGroup),
    );
  }
  onEditStart(triggerable) {
    this._levelSlider.value = triggerable.intParams[0];
    this._comparisonGroup.selected = triggerable.intParams[1];
  }
  readIntParamsFromForm() {
    return [this._levelSlider.value, this._comparisonGroup.selected];
  }
};

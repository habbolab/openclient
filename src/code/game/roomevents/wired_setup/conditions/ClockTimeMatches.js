var ClockTimeMatches = class extends DefaultConditionType {
  static {
    __name(this, "ClockTimeMatches");
  }
  _secondsElapsedSlider = null;
  _minutesElapsedSlider = null;
  _comparisonGroup = null;
  get code() {
    return ConditionCodes.CLOCK_TIME_MATCHES;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._secondsElapsedSlider = presetManager.createSliderSection(
      "wiredfurni.params.clock_seconds_elapsed",
      "seconds",
      new SliderValuePulses(),
      0,
      119,
      1,
      false,
    );
    this._minutesElapsedSlider = presetManager.createSliderSection(
      "wiredfurni.params.clock_minutes_elapsed",
      "minutes",
      new SliderValueInteger(),
      0,
      99,
      1,
      false,
    );
    this._comparisonGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("comparison.0")),
      new RadioButtonParam(1, this.l("comparison.1")),
      new RadioButtonParam(2, this.l("comparison.2")),
    ]);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("comparison_selection"), this._comparisonGroup),
      this._minutesElapsedSlider,
      this._secondsElapsedSlider,
    );
  }
  onEditStart(triggerable) {
    let seconds = triggerable.intParams[0];
    let minutes = triggerable.intParams[1];
    let halfSecond = triggerable.intParams[2];
    this._secondsElapsedSlider.value = seconds * 2 + halfSecond;
    this._minutesElapsedSlider.value = minutes;
    this._comparisonGroup.selected = triggerable.intParams[3];
  }
  readIntParamsFromForm() {
    let value = this._secondsElapsedSlider.value;
    let seconds = Math.floor(value / 2);
    let halfSecond = value % 2;
    return [seconds, this._minutesElapsedSlider.value, halfSecond, this._comparisonGroup.selected];
  }
};

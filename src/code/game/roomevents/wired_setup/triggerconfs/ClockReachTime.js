var ClockReachTime = class extends DefaultTriggerConf {
  static {
    __name(this, "ClockReachTime");
  }
  _sliderSeconds = null;
  _sliderMinutes = null;
  get code() {
    return TriggerConfCodes.CLOCK_REACH_TIME;
  }
  readIntParamsFromForm() {
    let value = this._sliderSeconds.value;
    let seconds = Math.floor(value / 2);
    let halfSecond = value % 2;
    return [seconds, this._sliderMinutes.value, halfSecond];
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._sliderSeconds = presetManager.createSliderSection(
      "wiredfurni.params.clock_seconds_elapsed",
      "seconds",
      new SliderValuePulses(),
      0,
      119,
      1,
      false,
    );
    this._sliderMinutes = presetManager.createSliderSection(
      "wiredfurni.params.clock_minutes_elapsed",
      "minutes",
      new SliderValueInteger(),
      0,
      99,
      1,
      false,
    );
    wiredUIBuilder.addElements(this._sliderMinutes, this._sliderSeconds);
  }
  onEditStart(triggerable) {
    let seconds = triggerable.intParams[0];
    let minutes = triggerable.intParams[1];
    let halfSecond = triggerable.intParams[2];
    this._sliderSeconds.value = seconds * 2 + halfSecond;
    this._sliderMinutes.value = minutes;
  }
};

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
    let t = Math.floor(value / 2);
    let r = value % 2;
    return [t, this._sliderMinutes.value, r];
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
    let t = triggerable.intParams[0];
    let r = triggerable.intParams[1];
    let a = triggerable.intParams[2];
    this._sliderSeconds.value = t * 2 + a;
    this._sliderMinutes.value = r;
  }
};

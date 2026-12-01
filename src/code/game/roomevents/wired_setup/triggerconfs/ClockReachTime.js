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
    let e = this._sliderSeconds.value;
    let t = Math.floor(e / 2);
    let r = e % 2;
    return [t, this._sliderMinutes.value, r];
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._sliderSeconds = e.createSliderSection(
      "wiredfurni.params.clock_seconds_elapsed",
      "seconds",
      new SliderValuePulses(),
      0,
      119,
      1,
      false,
    );
    this._sliderMinutes = e.createSliderSection(
      "wiredfurni.params.clock_minutes_elapsed",
      "minutes",
      new SliderValueInteger(),
      0,
      99,
      1,
      false,
    );
    r.addElements(this._sliderMinutes, this._sliderSeconds);
  }
  onEditStart(e) {
    let t = e.intParams[0];
    let r = e.intParams[1];
    let a = e.intParams[2];
    this._sliderSeconds.value = t * 2 + a;
    this._sliderMinutes.value = r;
  }
};

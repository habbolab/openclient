var TriggerPeriodically = class extends DefaultTriggerConf {
  static {
    __name(this, "TriggerPeriodically");
  }
  _timeSlider = null;
  get code() {
    return TriggerConfCodes.TRIGGER_PERIODICALLY;
  }
  readIntParamsFromForm() {
    return [this._timeSlider.value];
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._timeSlider = e.createSliderSection("wiredfurni.params.settime3", "", new SliderValuePulses(), 1, 120, 1);
    this._timeSlider.value = 1;
    r.addElements(this._timeSlider);
  }
  onEditStart(e) {
    this._timeSlider.value = e.intParams[0];
  }
};

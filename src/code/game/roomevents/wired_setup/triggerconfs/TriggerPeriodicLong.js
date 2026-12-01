var TriggerPeriodicLong = class extends TriggerPeriodically {
  static {
    __name(this, "TriggerPeriodicLong");
  }
  get code() {
    return TriggerConfCodes.PERIODIC_LONG;
  }
  readIntParamsFromForm() {
    return [this._timeSlider.value];
  }
  get inputMode() {
    return TriggerPeriodically.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._timeSlider = e.createSliderSection("wiredfurni.params.settime3", "", new SliderValueSeconds5(), 1, 120, 1);
    this._timeSlider.value = 1;
    r.addElements(this._timeSlider);
  }
  onEditStart(e) {
    this._timeSlider.value = e.intParams[0];
  }
};

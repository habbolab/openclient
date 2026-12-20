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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._timeSlider = presetManager.createSliderSection(
      "wiredfurni.params.settime3",
      "",
      new SliderValueSeconds5(),
      1,
      120,
      1,
    );
    this._timeSlider.value = 1;
    wiredUIBuilder.addElements(this._timeSlider);
  }
  onEditStart(triggerable) {
    this._timeSlider.value = triggerable.intParams[0];
  }
};

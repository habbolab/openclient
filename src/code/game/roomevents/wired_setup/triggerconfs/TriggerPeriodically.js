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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._timeSlider = presetManager.createSliderSection(
      "wiredfurni.params.settime3",
      "",
      new SliderValuePulses(),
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

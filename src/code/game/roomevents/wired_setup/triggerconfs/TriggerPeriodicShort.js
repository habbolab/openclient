var TriggerPeriodicShort = class extends DefaultTriggerConf {
  static {
    __name(this, "TriggerPeriodicShort");
  }
  _timeSlider = null;
  get code() {
    return TriggerConfCodes.PERIODIC_SHORT;
  }
  readIntParamsFromForm() {
    return [this._timeSlider.value];
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._timeSlider = presetManager.createSliderSection(
      "wiredfurni.params.setshorttime",
      "ms",
      new SliderValueMilliseconds50(),
      1,
      10,
      1,
      false,
    );
    this._timeSlider.value = 1;
    wiredUIBuilder.addElements(this._timeSlider);
  }
  onEditStart(triggerable) {
    this._timeSlider.value = triggerable.intParams[0];
  }
};

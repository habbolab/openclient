var TimeElapsedMore = class extends DefaultConditionType {
  static {
    __name(this, "TimeElapsedMore");
  }
  _timeSlider = null;
  get code() {
    return ConditionCodes.TIME_ELAPSED_MORE;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._timeSlider = presetManager.createSliderSection(
      "wiredfurni.params.allowafter2",
      "",
      SliderSection.CONVERTER_PULSES,
      1,
      1200,
      1,
    );
    this._timeSlider.value = 1;
    wiredUIBuilder.addElements(this._timeSlider);
  }
  onEditStart(triggerable) {
    this._timeSlider.value = triggerable.intParams[0] - 1;
  }
  readIntParamsFromForm() {
    return [this._timeSlider.value + 1];
  }
};

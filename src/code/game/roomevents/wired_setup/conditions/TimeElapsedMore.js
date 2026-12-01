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
  buildInputs(e, t, r) {
    this._timeSlider = e.createSliderSection(
      "wiredfurni.params.allowafter2",
      "",
      SliderSection.CONVERTER_PULSES,
      1,
      1200,
      1,
    );
    this._timeSlider.value = 1;
    r.addElements(this._timeSlider);
  }
  onEditStart(e) {
    this._timeSlider.value = e.intParams[0] - 1;
  }
  readIntParamsFromForm() {
    return [this._timeSlider.value + 1];
  }
};

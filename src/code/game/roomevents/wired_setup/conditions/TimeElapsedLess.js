var TimeElapsedLess = class extends DefaultConditionType {
  static {
    __name(this, "TimeElapsedLess");
  }
  _timeSlider = null;
  get code() {
    return ConditionCodes.TIME_ELAPSED_LESS;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._timeSlider = e.createSliderSection(
      "wiredfurni.params.allowbefore2",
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

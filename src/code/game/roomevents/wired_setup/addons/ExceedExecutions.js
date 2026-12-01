var ExceedExecutions = class extends DefaultAddonType {
  static {
    __name(this, "ExceedExecutions");
  }
  _executionsSlider = null;
  _timeWindowSlider = null;
  get code() {
    return AddonCodes.EXCEED_EXECUTIONS;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._executionsSlider = e.createSliderSection(
      "wiredfurni.params.setexecutions",
      "amount",
      SliderSection.CONVERTER_ECHO,
      1,
      100,
      1,
      false,
    );
    this._timeWindowSlider = e.createSliderSection(
      "wiredfurni.params.settimewindow",
      "timewindow",
      new SliderValuePulses(),
      1,
      20,
      1,
      false,
    );
    r.addElements(this._executionsSlider, this._timeWindowSlider);
  }
  onEditStart(e) {
    this._executionsSlider.value = e.intParams[0] ?? 0;
    this._timeWindowSlider.value = e.intParams[1] ?? 0;
  }
  readIntParamsFromForm() {
    return [this._executionsSlider.value, this._timeWindowSlider.value];
  }
};

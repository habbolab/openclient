var AdjustClock = class extends DefaultActionType {
  static {
    __name(this, "AdjustClock");
  }
  _secondsSlider = null;
  _minutesSlider = null;
  _operatorGroup = null;
  get code() {
    return ActionTypeCodes.ADJUST_CLOCK;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._secondsSlider = e.createSliderSection(
      "wiredfurni.params.clock_seconds",
      "seconds",
      new SliderValuePulses(),
      0,
      119,
      1,
      false,
    );
    this._minutesSlider = e.createSliderSection(
      "wiredfurni.params.clock_minutes",
      "minutes",
      SliderSection.CONVERTER_ECHO,
      0,
      99,
      1,
      false,
    );
    this._operatorGroup = e.createRadioGroup([
      new RadioButtonParam(0, this.l("operator.0")),
      new RadioButtonParam(1, this.l("operator.1")),
      new RadioButtonParam(2, this.l("operator.2")),
    ]);
    r.addElements(
      e.createSection(this.l("choose_type"), this._operatorGroup),
      this._minutesSlider,
      this._secondsSlider,
    );
  }
  onEditStart(e) {
    let t = e.intParams[0] ?? 0;
    let r = e.intParams[1] ?? 0;
    let a = e.intParams[2] ?? 0;
    this._secondsSlider.value = t * 2 + a;
    this._minutesSlider.value = r;
    this._operatorGroup.selected = e.intParams[3] ?? 0;
  }
  readIntParamsFromForm() {
    let e = this._secondsSlider.value;
    let t = Math.floor(e / 2);
    let r = e % 2;
    return [t, this._minutesSlider.value, r, this._operatorGroup.selected];
  }
};

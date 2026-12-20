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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._secondsSlider = presetManager.createSliderSection(
      "wiredfurni.params.clock_seconds",
      "seconds",
      new SliderValuePulses(),
      0,
      119,
      1,
      false,
    );
    this._minutesSlider = presetManager.createSliderSection(
      "wiredfurni.params.clock_minutes",
      "minutes",
      SliderSection.CONVERTER_ECHO,
      0,
      99,
      1,
      false,
    );
    this._operatorGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("operator.0")),
      new RadioButtonParam(1, this.l("operator.1")),
      new RadioButtonParam(2, this.l("operator.2")),
    ]);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("choose_type"), this._operatorGroup),
      this._minutesSlider,
      this._secondsSlider,
    );
  }
  onEditStart(triggerable) {
    let seconds = triggerable.intParams[0] ?? 0;
    let minutes = triggerable.intParams[1] ?? 0;
    let halfSecond = triggerable.intParams[2] ?? 0;
    this._secondsSlider.value = seconds * 2 + halfSecond;
    this._minutesSlider.value = minutes;
    this._operatorGroup.selected = triggerable.intParams[3] ?? 0;
  }
  readIntParamsFromForm() {
    let value = this._secondsSlider.value;
    let seconds = Math.floor(value / 2);
    let halfSecond = value % 2;
    return [seconds, this._minutesSlider.value, halfSecond, this._operatorGroup.selected];
  }
};

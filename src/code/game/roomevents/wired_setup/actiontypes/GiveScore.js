var GiveScore = class GiveScore extends DefaultActionType {
  static {
    __name(this, "GiveScore");
  }
  static _counterSliderMaxValue = 10;
  static _counterSliderUnlimitedValue = GiveScore._counterSliderMaxValue + 1;
  _pointsSlider = null;
  _timesSlider = null;
  previewBubbleWidth = null;
  get code() {
    return ActionTypeCodes.GIVE_SCORE;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._pointsSlider = presetManager.createSliderSection(
      "wiredfurni.params.setpoints2",
      "",
      SliderSection.CONVERTER_ECHO,
      1,
      1e3,
      1,
    );
    this._timesSlider = presetManager.createSliderSection(
      "wiredfurni.params.settimesingame",
      "times",
      new SliderValueCountOrUnlimited(GiveScore._counterSliderUnlimitedValue),
      1,
      GiveScore._counterSliderUnlimitedValue,
      1,
      false,
    );
    this.previewBubbleWidth = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("points_operation.0")),
      new RadioButtonParam(1, this.l("points_operation.1")),
    ]);
    wiredUIBuilder.addElements(
      this._pointsSlider,
      this._timesSlider,
      presetManager.createSection(this.l("points_operation"), this.previewBubbleWidth),
    );
  }
  onEditStart(triggerable) {
    let t = triggerable.intParams[0] ?? 0;
    let r = triggerable.intParams[1] ?? 0;
    let a = 0;
    if (t < 0) {
      t = -t;
      a = 1;
    }
    this._timesSlider.visible = r !== 0;
    this.previewBubbleWidth.selected = a;
    this._pointsSlider.value = t;
    this._timesSlider.value = r === 0 ? GiveScore._counterSliderUnlimitedValue : r;
  }
  readIntParamsFromForm() {
    let e = this._pointsSlider.value;
    if (this.previewBubbleWidth.selected === 1) {
      e = -e;
    }
    let t = this._timesSlider.value === GiveScore._counterSliderUnlimitedValue ? 0 : this._timesSlider.value;
    return [e, t];
  }
};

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
    let points = triggerable.intParams[0] ?? 0;
    let times = triggerable.intParams[1] ?? 0;
    let operation = 0;
    if (points < 0) {
      points = -points;
      operation = 1;
    }
    this._timesSlider.visible = times !== 0;
    this.previewBubbleWidth.selected = operation;
    this._pointsSlider.value = points;
    this._timesSlider.value = times === 0 ? GiveScore._counterSliderUnlimitedValue : times;
  }
  readIntParamsFromForm() {
    let points = this._pointsSlider.value;
    if (this.previewBubbleWidth.selected === 1) {
      points = -points;
    }
    let times = this._timesSlider.value === GiveScore._counterSliderUnlimitedValue ? 0 : this._timesSlider.value;
    return [points, times];
  }
};

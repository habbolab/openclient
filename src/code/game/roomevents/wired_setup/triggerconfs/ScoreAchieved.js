var ScoreAchieved = class extends DefaultTriggerConf {
  static {
    __name(this, "ScoreAchieved");
  }
  _scoreSlider = null;
  _teamSelection = null;
  get code() {
    return TriggerConfCodes.SCORE_ACHIEVED;
  }
  readIntParamsFromForm() {
    return [this._scoreSlider.value, this._teamSelection.selected];
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._teamSelection = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, this.l("team.any"), null, null, true),
        new RadioButtonParam(1, this.l("team.1")),
        new RadioButtonParam(2, this.l("team.2")),
        new RadioButtonParam(3, this.l("team.3")),
        new RadioButtonParam(4, this.l("team.4")),
      ],
      null,
      2,
    );
    this._scoreSlider = presetManager.createSliderSection(
      "wiredfurni.params.setscore2",
      "points",
      new SliderValueInteger(),
      1,
      1e3,
      1,
    );
    this._scoreSlider.value = 1;
    wiredUIBuilder.addElements(presetManager.createSection(this.l("team"), this._teamSelection), this._scoreSlider);
  }
  onEditStart(triggerable) {
    this._scoreSlider.value = triggerable.intParams[0];
    this._teamSelection.selected = triggerable.intParams[1];
  }
};

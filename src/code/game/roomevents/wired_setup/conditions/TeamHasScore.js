var TeamHasScore = class extends DefaultConditionType {
  static {
    __name(this, "TeamHasScore");
  }
  _teamSelection = null;
  _comparisonGroup = null;
  _scoreSlider = null;
  get code() {
    return ConditionCodes.TEAM_HAS_SCORE;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._teamSelection = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, this.l("team.triggerer"), null, null, true),
        new RadioButtonParam(1, this.l("team.1")),
        new RadioButtonParam(2, this.l("team.2")),
        new RadioButtonParam(3, this.l("team.3")),
        new RadioButtonParam(4, this.l("team.4")),
      ],
      null,
      2,
    );
    this._comparisonGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("comparison.0")),
      new RadioButtonParam(1, this.l("comparison.1")),
      new RadioButtonParam(2, this.l("comparison.2")),
    ]);
    this._scoreSlider = presetManager.createSliderSection(
      "wiredfurni.params.setscore2",
      "points",
      new SliderValueInteger(),
      0,
      1e3,
      1,
    );
    this._scoreSlider.value = 1;
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("team"), this._teamSelection),
      presetManager.createSection(this.l("comparison_selection"), this._comparisonGroup),
      this._scoreSlider,
    );
  }
  onEditStart(triggerable) {
    this._teamSelection.selected = triggerable.intParams[0];
    this._scoreSlider.value = triggerable.intParams[1];
    this._comparisonGroup.selected = triggerable.intParams[2];
  }
  readIntParamsFromForm() {
    return [this._teamSelection.selected, this._scoreSlider.value, this._comparisonGroup.selected];
  }
};

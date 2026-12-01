var TeamIsWinning = class extends DefaultConditionType {
  static {
    __name(this, "TeamIsWinning");
  }
  _teamSelection = null;
  _placementGroup = null;
  get code() {
    return ConditionCodes.TEAM_IS_WINNING;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._teamSelection = e.createRadioGroup(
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
    this._placementGroup = e.createRadioGroup(
      [
        new RadioButtonParam(0, this.l("placement.1")),
        new RadioButtonParam(1, this.l("placement.2")),
        new RadioButtonParam(2, this.l("placement.3")),
        new RadioButtonParam(3, this.l("placement.4")),
      ],
      null,
      4,
    );
    r.addElements(
      e.createSection(this.l("team"), this._teamSelection),
      e.createSection(this.l("placement_selection"), this._placementGroup),
    );
  }
  onEditStart(e) {
    this._teamSelection.selected = e.intParams[0];
    this._placementGroup.selected = e.intParams[1];
  }
  readIntParamsFromForm() {
    return [this._teamSelection.selected, this._placementGroup.selected];
  }
};

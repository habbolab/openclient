var ActorIsInTeam = class extends DefaultConditionType {
  static {
    __name(this, "ActorIsInTeam");
  }
  _teamSelection = null;
  get code() {
    return ConditionCodes.ACTOR_IS_IN_TEAM;
  }
  get negativeCode() {
    return ConditionCodes.NOT_ACTOR_IS_IN_TEAM;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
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
    wiredUIBuilder.addElements(presetManager.createSection(this.l("team"), this._teamSelection));
  }
  onEditStart(triggerable) {
    this._teamSelection.selected = triggerable.intParams[0];
  }
  readIntParamsFromForm() {
    return [this._teamSelection.selected];
  }
};

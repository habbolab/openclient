var GiveScoreToPredefinedTeam = class extends GiveScore {
  static {
    __name(this, "GiveScoreToPredefinedTeam");
  }
  _teamSelection = null;
  get code() {
    return ActionTypeCodes.GIVE_SCORE_TO_PREDEFINED_TEAM;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    super.buildInputs(presetManager, wiredStyle, wiredUIBuilder);
    this._teamSelection = presetManager.createRadioGroup(
      [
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
    super.onEditStart(triggerable);
    this._teamSelection.selected = triggerable.intParams[2] ?? 1;
  }
  readIntParamsFromForm() {
    let intParams = super.readIntParamsFromForm();
    intParams.push(this._teamSelection.selected);
    return intParams;
  }
};

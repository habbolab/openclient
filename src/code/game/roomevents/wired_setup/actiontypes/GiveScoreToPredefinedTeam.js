var GiveScoreToPredefinedTeam = class extends GiveScore {
  static {
    __name(this, "GiveScoreToPredefinedTeam");
  }
  _teamSelection = null;
  get code() {
    return ActionTypeCodes.GIVE_SCORE_TO_PREDEFINED_TEAM;
  }
  buildInputs(e, t, r) {
    super.buildInputs(e, t, r);
    this._teamSelection = e.createRadioGroup(
      [
        new RadioButtonParam(1, this.l("team.1")),
        new RadioButtonParam(2, this.l("team.2")),
        new RadioButtonParam(3, this.l("team.3")),
        new RadioButtonParam(4, this.l("team.4")),
      ],
      null,
      2,
    );
    r.addElements(e.createSection(this.l("team"), this._teamSelection));
  }
  onEditStart(e) {
    super.onEditStart(e);
    this._teamSelection.selected = e.intParams[2] ?? 1;
  }
  readIntParamsFromForm() {
    let e = super.readIntParamsFromForm();
    e.push(this._teamSelection.selected);
    return e;
  }
};

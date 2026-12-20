var UsersInTeam = class extends DefaultSelectorType {
  static {
    __name(this, "UsersInTeam");
  }
  _teamSelection = null;
  get code() {
    return SelectorCodes.USERS_IN_TEAM;
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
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
    let section = presetManager.createSection(this.l("team"), this._teamSelection);
    wiredUIBuilder.addElements(section);
  }
  onEditStart(triggerable) {
    this._teamSelection.selected = triggerable.intParams[0];
  }
  readIntParamsFromForm() {
    return [this._teamSelection.selected];
  }
};

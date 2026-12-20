var JoinTeam = class extends DefaultActionType {
  static {
    __name(this, "JoinTeam");
  }
  _teamSelection = null;
  previewBubbleWidth = null;
  get code() {
    return ActionTypeCodes.JOIN_TEAM;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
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
    let section = presetManager.createSection(this.l("team"), this._teamSelection);
    this.previewBubbleWidth = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("team_type.0")),
      new RadioButtonParam(1, this.l("team_type.1")),
      new RadioButtonParam(2, this.l("team_type.2")),
    ]);
    let typeSection = presetManager.createSection(this.l("choose_type"), this.previewBubbleWidth);
    wiredUIBuilder.addElements(section, typeSection);
  }
  onEditStart(triggerable) {
    this._teamSelection.selected = triggerable.intParams[0] ?? 1;
    this.previewBubbleWidth.selected = triggerable.intParams[1] ?? 0;
  }
  readIntParamsFromForm() {
    return [this._teamSelection.selected, this.previewBubbleWidth.selected];
  }
};

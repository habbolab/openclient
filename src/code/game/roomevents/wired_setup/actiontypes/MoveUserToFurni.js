var MoveUserToFurni = class extends DefaultActionType {
  static {
    __name(this, "MoveUserToFurni");
  }
  _modeGroup = null;
  get code() {
    return ActionTypeCodes.MOVE_USER_TO_FURNI;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._modeGroup = e.createRadioGroup([
      new RadioButtonParam(0, this.l("user_move.walkmode.0")),
      new RadioButtonParam(1, this.l("user_move.walkmode.1")),
      new RadioButtonParam(2, this.l("user_move.walkmode.2")),
    ]);
    this._modeGroup.selected = 0;
    r.addElements(e.createSection(this.l("user_move.walkmode"), this._modeGroup));
  }
  onEditStart(e) {
    this._modeGroup.selected = e.intParams[0] ?? 0;
  }
  readIntParamsFromForm() {
    return [this._modeGroup.selected];
  }
  furniSelectionTitle(e) {
    return "wiredfurni.params.sources.furni.title.mv.1";
  }
  userSelectionTitle(e) {
    return "wiredfurni.params.sources.furni.title.mv_user2";
  }
  advancedAlwaysVisible() {
    return true;
  }
};

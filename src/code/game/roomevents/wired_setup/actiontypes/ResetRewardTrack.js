var ResetRewardTrack = class ResetRewardTrack extends DefaultActionType {
  static {
    __name(this, "ResetRewardTrack");
  }
  static ID_RESTRICT = "^	";
  _trackIdInput;
  get code() {
    return ActionTypeCodes.RESET_REWARD_TRACK;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._trackIdInput = e.createNamedTextInput(
      new TextInputParam("", 100, null, -1, ResetRewardTrack.ID_RESTRICT),
      "${wiredfurni.params.reward_track.track_id}",
    );
    r.addElements(e.createSection("${wiredfurni.params.reward_track.reset.track}", this._trackIdInput));
  }
  readStringParamFromForm() {
    return this._trackIdInput.text;
  }
  onEditStart(e) {
    this._trackIdInput.text = e.stringParam;
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};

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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._trackIdInput = presetManager.createNamedTextInput(
      new TextInputParam("", 100, null, -1, ResetRewardTrack.ID_RESTRICT),
      "${wiredfurni.params.reward_track.track_id}",
    );
    wiredUIBuilder.addElements(
      presetManager.createSection("${wiredfurni.params.reward_track.reset.track}", this._trackIdInput),
    );
  }
  readStringParamFromForm() {
    return this._trackIdInput.text;
  }
  onEditStart(triggerable) {
    this._trackIdInput.text = triggerable.stringParam;
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};

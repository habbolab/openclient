var ProgressRewardTrack = class ProgressRewardTrack extends DefaultActionType {
  static {
    __name(this, "ProgressRewardTrack");
  }
  static ID_RESTRICT = "a-zA-Z0-9_";
  _trackIdInput;
  _taskIdInput;
  _addToExistingScore;
  _scoreSection;
  get code() {
    return ActionTypeCodes.PROGRESS_REWARD_TRACK;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._trackIdInput = e.createNamedTextInput(
      new TextInputParam("", 100, null, -1, ProgressRewardTrack.ID_RESTRICT),
      "${wiredfurni.params.reward_track.track_id}",
    );
    this._taskIdInput = e.createNamedTextInput(
      new TextInputParam("", 100, null, -1, ProgressRewardTrack.ID_RESTRICT),
      "${wiredfurni.params.reward_track.task_id}",
    );
    let a = e.createSimpleListView(true, [this._trackIdInput, this._taskIdInput]);
    let s = e.createSection("${wiredfurni.params.reward_track.progress.ids}", a);
    this._addToExistingScore = e.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.params.reward_track.add_to_existing_score}"),
    );
    let o = e.createSection("${wiredfurni.params.reward_track.progress.mode}", this._addToExistingScore);
    this._scoreSection = e.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.reward_track.score}",
      1,
      2147483647,
    );
    r.addElements(s, o, this._scoreSection);
  }
  readIntParamsFromForm() {
    return [
      this._addToExistingScore.selected ? 1 : 0,
      this._scoreSection.option,
      this._scoreSection.numberValue,
      this._scoreSection.target,
    ];
  }
  readStringParamFromForm() {
    return this._trackIdInput.text + "	" + this._taskIdInput.text;
  }
  readVariableIdsFromForm() {
    return [this._scoreSection.finalizeSelection];
  }
  onEditStart(e) {
    this._trackIdInput.text = e.getString(0);
    this._taskIdInput.text = e.getString(1);
    this._addToExistingScore.selected = e.getBoolean(0);
    let t = e.variableIds[0];
    let r = e.getInt(1);
    let a = e.getInt(2);
    let s = e.getInt(3);
    if (r === 0) {
      t = WiredVariable.NO_VARIABLE_ID;
    }
    this._scoreSection.init(e.wiredContext.roomVariablesList, t, s, r, a);
  }
  onEditInitialized() {
    this._scoreSection.onEditInitialized();
  }
  mergedSelections() {
    return [[0, 1]];
  }
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  setMergedType(e, t) {
    this._scoreSection.target = t;
  }
  getMergedType(e) {
    return this._scoreSection.target;
  }
  getCustomSourcesForMergedType(e) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(e) {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};

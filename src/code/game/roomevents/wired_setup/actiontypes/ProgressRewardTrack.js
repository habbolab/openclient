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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._trackIdInput = presetManager.createNamedTextInput(
      new TextInputParam("", 100, null, -1, ProgressRewardTrack.ID_RESTRICT),
      "${wiredfurni.params.reward_track.track_id}",
    );
    this._taskIdInput = presetManager.createNamedTextInput(
      new TextInputParam("", 100, null, -1, ProgressRewardTrack.ID_RESTRICT),
      "${wiredfurni.params.reward_track.task_id}",
    );
    let simpleListView = presetManager.createSimpleListView(true, [this._trackIdInput, this._taskIdInput]);
    let section = presetManager.createSection("${wiredfurni.params.reward_track.progress.ids}", simpleListView);
    this._addToExistingScore = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.params.reward_track.add_to_existing_score}"),
    );
    let modeSection = presetManager.createSection(
      "${wiredfurni.params.reward_track.progress.mode}",
      this._addToExistingScore,
    );
    this._scoreSection = presetManager.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.reward_track.score}",
      1,
      2147483647,
    );
    wiredUIBuilder.addElements(section, modeSection, this._scoreSection);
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
  onEditStart(triggerable) {
    this._trackIdInput.text = triggerable.getString(0);
    this._taskIdInput.text = triggerable.getString(1);
    this._addToExistingScore.selected = triggerable.getBoolean(0);
    let variableId = triggerable.variableIds[0];
    let int = triggerable.getInt(1);
    let numberValue = triggerable.getInt(2);
    let target = triggerable.getInt(3);
    if (int === 0) {
      variableId = WiredVariable.NO_VARIABLE_ID;
    }
    this._scoreSection.init(triggerable.wiredContext.roomVariablesList, variableId, target, int, numberValue);
  }
  onEditInitialized() {
    this._scoreSection.onEditInitialized();
  }
  mergedSelections() {
    return [[0, 1]];
  }
  mergedSelectionTitle(mergedIndex) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  setMergedType(mergedIndex, sourceType) {
    this._scoreSection.target = sourceType;
  }
  getMergedType(mergedIndex) {
    return this._scoreSection.target;
  }
  getCustomSourcesForMergedType(mergedIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(mergedIndex) {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};

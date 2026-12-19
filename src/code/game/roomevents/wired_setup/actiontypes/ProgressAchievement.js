var ProgressAchievement = class extends DefaultActionType {
  static {
    __name(this, "ProgressAchievement");
  }
  _achievementDropdown = null;
  _progressionMode = null;
  _scoreSection = null;
  get negativeCode() {
    return ActionTypeCodes.PROGRESS_ACHIEVEMENT;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._achievementDropdown = e.createDropdown(new DropdownParam("${wiredfurni.params.progress_achievement.name}"));
    this._progressionMode = e.createRadioGroup([
      new RadioButtonParam(1, "${wiredfurni.params.progress_achievement.mode.1}"),
      new RadioButtonParam(0, "${wiredfurni.params.progress_achievement.mode.0}"),
    ]);
    this._scoreSection = e.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.progress_achievement.score}",
      0,
      2147483647,
    );
    r.addElements(
      e.createSection("${wiredfurni.params.progress_achievement.name}", this._achievementDropdown),
      e.createSection("${wiredfurni.params.progress_achievement.mode}", this._progressionMode),
      this._scoreSection,
    );
  }
  onEditStart(e) {
    this.initializeDropdownOptions();
    this.achievementName = e.stringParam;
    this._progressionMode.selected = e.getInt(0);
    this._scoreSection.init(
      e.wiredContext.roomVariablesList,
      e.variableIds[0] ?? "",
      e.getInt(3),
      e.getInt(1),
      e.getInt(2),
    );
  }
  onEditInitialized() {
    this._scoreSection.onEditInitialized();
  }
  readIntParamsFromForm() {
    return [
      this._progressionMode.selected,
      this._scoreSection.option,
      this._scoreSection.numberValue,
      this._scoreSection.target,
    ];
  }
  readStringParamFromForm() {
    return this.achievementName;
  }
  readVariableIdsFromForm() {
    return [this._scoreSection.finalizeSelection];
  }
  mergedSelections() {
    return [[0, 1]];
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
  get forceHidePickFurniInstructions() {
    return true;
  }
  initializeDropdownOptions() {
    let e = [];
    for (let t = 0; t < this.roomEvents.achievementsInRoom.length; t += 1)
      e.push(new ExpandableDropdownOption(t, this.roomEvents.achievementsInRoom[t]));
    this._achievementDropdown.reinit(e, -1);
  }
  set achievementName(e) {
    for (let t of this._achievementDropdown.dropdownOptions)
      if (t._rd1c4900accedcf === e) {
        this._achievementDropdown.selectedId = t.id;
        return;
      }
    this._achievementDropdown.selectedId = -1;
  }
  get achievementName() {
    return this._achievementDropdown.selected == null ? "" : this._achievementDropdown.selected._rd1c4900accedcf;
  }
};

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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._achievementDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.progress_achievement.name}"),
    );
    this._progressionMode = presetManager.createRadioGroup([
      new RadioButtonParam(1, "${wiredfurni.params.progress_achievement.mode.1}"),
      new RadioButtonParam(0, "${wiredfurni.params.progress_achievement.mode.0}"),
    ]);
    this._scoreSection = presetManager.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.progress_achievement.score}",
      0,
      2147483647,
    );
    wiredUIBuilder.addElements(
      presetManager.createSection("${wiredfurni.params.progress_achievement.name}", this._achievementDropdown),
      presetManager.createSection("${wiredfurni.params.progress_achievement.mode}", this._progressionMode),
      this._scoreSection,
    );
  }
  onEditStart(triggerable) {
    this.initializeDropdownOptions();
    this.achievementName = triggerable.stringParam;
    this._progressionMode.selected = triggerable.getInt(0);
    this._scoreSection.init(
      triggerable.wiredContext.roomVariablesList,
      triggerable.variableIds[0] ?? "",
      triggerable.getInt(3),
      triggerable.getInt(1),
      triggerable.getInt(2),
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
  get forceHidePickFurniInstructions() {
    return true;
  }
  initializeDropdownOptions() {
    let dropdownOptions = [];
    for (let i = 0; i < this.roomEvents.achievementsInRoom.length; i += 1)
      dropdownOptions.push(new ExpandableDropdownOption(i, this.roomEvents.achievementsInRoom[i]));
    this._achievementDropdown.reinit(dropdownOptions, -1);
  }
  set achievementName(achievementName) {
    for (let option of this._achievementDropdown.dropdownOptions)
      if (option.displayString === achievementName) {
        this._achievementDropdown.selectedId = option.id;
        return;
      }
    this._achievementDropdown.selectedId = -1;
  }
  get achievementName() {
    return this._achievementDropdown.selected == null ? "" : this._achievementDropdown.selected.displayString;
  }
};

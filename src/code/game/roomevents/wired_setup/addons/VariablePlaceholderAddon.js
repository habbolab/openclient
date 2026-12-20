var VariablePlaceholderAddon = class VariablePlaceholderAddon extends DefaultAddonType {
  static {
    __name(this, "VariablePlaceholderAddon");
  }
  _placeholderNameSection = null;
  _chooseVariableSection = null;
  _placeholderModeSection = null;
  _placeholderTypeSection = null;
  _latestSelectedVariable = null;
  get code() {
    return AddonCodes.VARIABLE_PLACEHOLDER;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._placeholderNameSection = presetManager.createPlaceholderNameSection(this.l("texts.placeholder_name"), "$");
    this._chooseVariableSection = presetManager.createChooseVariableSection(
      0,
      this.mergedSourceOptions(0),
      VariablePlaceholderAddon.variableSelectionFilter,
      this.onChangeVariable,
    );
    this._placeholderModeSection = presetManager.createVariablePlaceholderModeSection(
      this.l("texts.variable_display_type"),
    );
    this._placeholderTypeSection = presetManager.createPlaceholderTypeSection();
    wiredUIBuilder.addElements(
      this._placeholderNameSection,
      this._chooseVariableSection,
      this._placeholderModeSection,
      this._placeholderTypeSection,
    );
  }
  onEditStart(triggerable) {
    let parts = triggerable.stringParam.split("	");
    let placeholderName = parts[0] ?? "";
    let delimiter = parts.length > 1 ? parts[1] : "";
    let variableId = triggerable.variableIds[0] ?? "";
    let boolean = triggerable.getBoolean(0);
    let int = triggerable.getInt(1);
    let isTextMode = triggerable.getBoolean(2);
    this._placeholderModeSection.isTextMode = isTextMode;
    this._placeholderNameSection.placeholderName = placeholderName;
    this._placeholderTypeSection.isShowMultiple = boolean;
    this._placeholderTypeSection.delimiter = delimiter;
    this._chooseVariableSection.init(triggerable.wiredContext.roomVariablesList, variableId, int);
    this._latestSelectedVariable = this._chooseVariableSection.selected;
    this.onChangeVariable(this._chooseVariableSection.selected);
    this.updateMultipleOptionVisibility();
  }
  onEditInitialized() {
    this._chooseVariableSection.onEditInitialized();
  }
  readIntParamsFromForm() {
    return [
      this._placeholderTypeSection.isShowMultiple ? 1 : 0,
      this._chooseVariableSection.target,
      this._placeholderModeSection.isTextMode ? 1 : 0,
    ];
  }
  readStringParamFromForm() {
    return this._placeholderTypeSection.isShowMultiple
      ? this._placeholderNameSection.placeholderName + "	" + this._placeholderTypeSection.delimiter
      : this._placeholderNameSection.placeholderName;
  }
  readVariableIdsFromForm() {
    return [this._chooseVariableSection.finalizeSelection];
  }
  mergedSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.merged.title.variables";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(selectionIndex, mergedType) {
    this._chooseVariableSection.target = mergedType;
    this.updateMultipleOptionVisibility();
  }
  getMergedType(selectionIndex) {
    return this._chooseVariableSection.target;
  }
  getCustomSourcesForMergedType(selectionIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  hasCustomTypePicker(selectionIndex) {
    return true;
  }
  static variableSelectionFilter(wiredVariable) {
    return wiredVariable.hasValue;
  }
  onChangeVariable = __name((latestSelectedVariable) => {
    let textModeDisabled = latestSelectedVariable == null || !latestSelectedVariable.hasTextConnector;
    this._placeholderModeSection.get(1).disabled = textModeDisabled;
    if (textModeDisabled) {
      this._placeholderModeSection.isTextMode = false;
    }
    if (
      this._placeholderNameSection.placeholderName === "" ||
      (this._latestSelectedVariable != null &&
        VariablePlaceholderAddon.prettifiedName(this._latestSelectedVariable) ===
          this._placeholderNameSection.placeholderName)
    ) {
      this._placeholderNameSection.placeholderName = VariablePlaceholderAddon.prettifiedName(latestSelectedVariable);
    }
    this._latestSelectedVariable = latestSelectedVariable;
  }, "onChangeVariable");
  static prettifiedName(wiredVariable) {
    return wiredVariable == null ? "" : RoomEventsUtil.flatVariableName(wiredVariable);
  }
  updateMultipleOptionVisibility() {
    let multipleUnavailable =
      this._chooseVariableSection.target === VariableExtraSourceTypes.CONTEXT_SOURCE ||
      this._chooseVariableSection.target === VariableExtraSourceTypes.GLOBAL_SOURCE;
    this._placeholderTypeSection.get(1).disabled = multipleUnavailable;
    if (multipleUnavailable) {
      this._placeholderTypeSection.isShowMultiple = false;
    }
  }
};

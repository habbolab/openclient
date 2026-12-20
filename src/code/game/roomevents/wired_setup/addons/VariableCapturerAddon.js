var VariableCapturerAddon = class VariableCapturerAddon extends DefaultAddonType {
  static {
    __name(this, "VariableCapturerAddon");
  }
  _placeholderNameSection = null;
  _chooseVariableSection = null;
  _placeholderModeSection = null;
  _latestSelectedVariable = null;
  get code() {
    return AddonCodes.VARIABLE_CAPTURER;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._placeholderNameSection = presetManager.createPlaceholderNameSection(this.l("texts.capturer_name"), "#");
    this._chooseVariableSection = presetManager.createChooseVariableSection(
      0,
      null,
      VariableCapturerAddon.variableSelectionFilter,
      this.onChangeVariable,
    );
    this._placeholderModeSection = presetManager.createVariablePlaceholderModeSection(
      this.l("texts.variable_input_type"),
    );
    wiredUIBuilder.addElements(this._placeholderNameSection, this._chooseVariableSection, this._placeholderModeSection);
  }
  onEditStart(triggerable) {
    let placeholderName = triggerable.stringParam.split("	")[0] ?? "";
    let variableId = triggerable.variableIds[0] ?? "";
    let boolean = triggerable.getBoolean(0);
    this._placeholderModeSection.isTextMode = boolean;
    this._placeholderNameSection.placeholderName = placeholderName;
    this._chooseVariableSection.init(
      triggerable.wiredContext.roomVariablesList,
      variableId,
      VariableExtraSourceTypes.CONTEXT_SOURCE,
    );
    this._latestSelectedVariable = this._chooseVariableSection.selected;
    this.onChangeVariable(this._chooseVariableSection.selected);
  }
  onEditInitialized() {
    this._chooseVariableSection.onEditInitialized();
  }
  readIntParamsFromForm() {
    return [this._placeholderModeSection.isTextMode ? 1 : 0];
  }
  readStringParamFromForm() {
    return this._placeholderNameSection.placeholderName;
  }
  readVariableIdsFromForm() {
    return [this._chooseVariableSection.finalizeSelection];
  }
  static variableSelectionFilter(wiredVariable) {
    return wiredVariable.hasValue && wiredVariable.canCreateAndDelete && wiredVariable.canWriteValue;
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
        VariableCapturerAddon.prettifiedName(this._latestSelectedVariable) ===
          this._placeholderNameSection.placeholderName)
    ) {
      this._placeholderNameSection.placeholderName = VariableCapturerAddon.prettifiedName(latestSelectedVariable);
    }
    this._latestSelectedVariable = latestSelectedVariable;
  }, "onChangeVariable");
  static prettifiedName(wiredVariable) {
    return wiredVariable == null ? "" : RoomEventsUtil.flatVariableName(wiredVariable);
  }
};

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
  buildInputs(e, t, r) {
    this._placeholderNameSection = e.createPlaceholderNameSection(this.l("texts.capturer_name"), "#");
    this._chooseVariableSection = e.createChooseVariableSection(
      0,
      null,
      VariableCapturerAddon.variableSelectionFilter,
      this.onChangeVariable,
    );
    this._placeholderModeSection = e.createVariablePlaceholderModeSection(this.l("texts.variable_input_type"));
    r.addElements(this._placeholderNameSection, this._chooseVariableSection, this._placeholderModeSection);
  }
  onEditStart(e) {
    let r = e.stringParam.split("	")[0] ?? "";
    let a = e.variableIds[0] ?? "";
    let s = e.getBoolean(0);
    this._placeholderModeSection.isTextMode = s;
    this._placeholderNameSection.placeholderName = r;
    this._chooseVariableSection.init(e.wiredContext.roomVariablesList, a, VariableExtraSourceTypes.CONTEXT_SOURCE);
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
  static variableSelectionFilter(e) {
    return e.hasValue && e.canCreateAndDelete && e.canWriteValue;
  }
  onChangeVariable = __name((e) => {
    let t = e == null || !e.hasTextConnector;
    this._placeholderModeSection.get(1).disabled = t;
    if (t) {
      this._placeholderModeSection.isTextMode = false;
    }
    if (
      this._placeholderNameSection.placeholderName === "" ||
      (this._latestSelectedVariable != null &&
        VariableCapturerAddon.prettifiedName(this._latestSelectedVariable) ===
          this._placeholderNameSection.placeholderName)
    ) {
      this._placeholderNameSection.placeholderName = VariableCapturerAddon.prettifiedName(e);
    }
    this._latestSelectedVariable = e;
  }, "onChangeVariable");
  static prettifiedName(e) {
    return e == null ? "" : RoomEventsUtil.flatVariableName(e);
  }
};

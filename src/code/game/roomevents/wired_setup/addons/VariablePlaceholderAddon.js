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
  buildInputs(e, t, r) {
    this._placeholderNameSection = e.createPlaceholderNameSection(this.l("texts.placeholder_name"), "$");
    this._chooseVariableSection = e.createChooseVariableSection(
      0,
      this.mergedSourceOptions(0),
      VariablePlaceholderAddon.variableSelectionFilter,
      this.onChangeVariable,
    );
    this._placeholderModeSection = e.createVariablePlaceholderModeSection(this.l("texts.variable_display_type"));
    this._placeholderTypeSection = e.createPlaceholderTypeSection();
    r.addElements(
      this._placeholderNameSection,
      this._chooseVariableSection,
      this._placeholderModeSection,
      this._placeholderTypeSection,
    );
  }
  onEditStart(e) {
    let t = e.stringParam.split("	");
    let r = t[0] ?? "";
    let a = t.length > 1 ? t[1] : "";
    let s = e.variableIds[0] ?? "";
    let o = e.getBoolean(0);
    let d = e.getInt(1);
    let c = e.getBoolean(2);
    this._placeholderModeSection.isTextMode = c;
    this._placeholderNameSection.placeholderName = r;
    this._placeholderTypeSection.isShowMultiple = o;
    this._placeholderTypeSection.delimiter = a;
    this._chooseVariableSection.init(e.wiredContext.roomVariablesList, s, d);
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
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.variables";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(e, t) {
    this._chooseVariableSection.target = t;
    this.updateMultipleOptionVisibility();
  }
  getMergedType(e) {
    return this._chooseVariableSection.target;
  }
  getCustomSourcesForMergedType(e) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  hasCustomTypePicker(e) {
    return true;
  }
  static variableSelectionFilter(e) {
    return e.hasValue;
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
        VariablePlaceholderAddon.prettifiedName(this._latestSelectedVariable) ===
          this._placeholderNameSection.placeholderName)
    ) {
      this._placeholderNameSection.placeholderName = VariablePlaceholderAddon.prettifiedName(e);
    }
    this._latestSelectedVariable = e;
  }, "onChangeVariable");
  static prettifiedName(e) {
    return e == null ? "" : RoomEventsUtil.flatVariableName(e);
  }
  updateMultipleOptionVisibility() {
    let e =
      this._chooseVariableSection.target === VariableExtraSourceTypes.CONTEXT_SOURCE ||
      this._chooseVariableSection.target === VariableExtraSourceTypes.GLOBAL_SOURCE;
    this._placeholderTypeSection.get(1).disabled = e;
    if (e) {
      this._placeholderTypeSection.isShowMultiple = false;
    }
  }
};

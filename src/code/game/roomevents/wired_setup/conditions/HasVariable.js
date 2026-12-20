var HasVariable = class HasVariable extends DefaultConditionType {
  static {
    __name(this, "HasVariable");
  }
  _picker = null;
  _section1 = null;
  _variableTarget = 0;
  get code() {
    return ConditionCodes.HAS_VARIABLE;
  }
  get negativeCode() {
    return ConditionCodes.NOT_HAS_VARIABLE;
  }
  static variableSelectionFilter(wiredVariable) {
    return !wiredVariable.alwaysAvailable;
  }
  readIntParamsFromForm() {
    return [this._variableTarget];
  }
  readVariableIdsFromForm() {
    return [this._picker.finalizeSelection];
  }
  onEditStart(triggerable) {
    let variableId = triggerable.variableIds[0];
    this._variableTarget = triggerable.intParams[0];
    this._picker.init(triggerable.wiredContext.roomVariablesList, variableId, this._variableTarget);
  }
  onEditInitialized() {
    this._section1.getSourceTypeSelector().select(this._variableTarget);
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let sourceTypeSelectorParam = new SourceTypeSelectorParam(
      this.mergedSourceOptions(0),
      this.createSourceTypeListener(0),
    );
    this._picker = presetManager.createVariablePicker(HasVariable.variableSelectionFilter);
    let sectionParam = new SectionParam(sourceTypeSelectorParam);
    this._section1 = presetManager.createSection(
      this.loc("wiredfurni.params.variables.variable_selection"),
      this._picker,
      sectionParam,
    );
    wiredUIBuilder.addElements(this._section1);
  }
  mergedSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.merged.title.variables";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(selectionIndex, variableTarget) {
    this._variableTarget = variableTarget;
    this._picker.variableTarget = this._variableTarget;
  }
  getMergedType(selectionIndex) {
    return this._variableTarget;
  }
  hasCustomTypePicker(selectionIndex) {
    return true;
  }
  getCustomSourcesForMergedType(selectionIndex) {
    return [VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};

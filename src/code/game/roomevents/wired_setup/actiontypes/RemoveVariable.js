var RemoveVariable = class RemoveVariable extends DefaultActionType {
  static {
    __name(this, "RemoveVariable");
  }
  _picker = null;
  _section1 = null;
  _variableTarget = 0;
  get code() {
    return ActionTypeCodes.REMOVE_VARIABLE;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let sourceTypeSelectorParam = new SourceTypeSelectorParam(
      this.mergedSourceOptions(0),
      this.createSourceTypeListener(0),
    );
    this._picker = presetManager.createVariablePicker(RemoveVariable.variableSelectionFilter);
    this._section1 = presetManager.createSection(
      this.loc("wiredfurni.params.variables.variable_selection"),
      this._picker,
      new SectionParam(sourceTypeSelectorParam),
    );
    wiredUIBuilder.addElements(this._section1);
  }
  onEditStart(triggerable) {
    let variableId = triggerable.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    this._variableTarget = triggerable.intParams[0] ?? 0;
    this._picker.init(triggerable.wiredContext.roomVariablesList, variableId, this._variableTarget);
  }
  onEditInitialized() {
    this._section1.getSourceTypeSelector().select(this._variableTarget);
  }
  readIntParamsFromForm() {
    return [this._variableTarget];
  }
  readVariableIdsFromForm() {
    return [this._picker.finalizeSelection];
  }
  mergedSelectionTitle(mergedIndex) {
    return "wiredfurni.params.sources.merged.title.variables";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(mergedIndex, variableTarget) {
    this._variableTarget = variableTarget;
    this._picker.variableTarget = this._variableTarget;
  }
  getMergedType(mergedIndex) {
    return this._variableTarget;
  }
  hasCustomTypePicker(mergedIndex) {
    return true;
  }
  getCustomSourcesForMergedType(mergedIndex) {
    return [VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  static variableSelectionFilter(wiredVariable) {
    return wiredVariable.canCreateAndDelete;
  }
};

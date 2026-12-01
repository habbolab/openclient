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
  static variableSelectionFilter(e) {
    return !e.alwaysAvailable;
  }
  readIntParamsFromForm() {
    return [this._variableTarget];
  }
  readVariableIdsFromForm() {
    return [this._picker.finalizeSelection];
  }
  onEditStart(e) {
    let t = e.variableIds[0];
    this._variableTarget = e.intParams[0];
    this._picker.init(e.wiredContext.roomVariablesList, t, this._variableTarget);
  }
  onEditInitialized() {
    this._section1.getSourceTypeSelector().select(this._variableTarget);
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    let a = new SourceTypeSelectorParam(this.mergedSourceOptions(0), this.createSourceTypeListener(0));
    this._picker = e.createVariablePicker(HasVariable.variableSelectionFilter);
    let s = new SectionParam(a);
    this._section1 = e.createSection(this.loc("wiredfurni.params.variables.variable_selection"), this._picker, s);
    r.addElements(this._section1);
  }
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.variables";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(e, t) {
    this._variableTarget = t;
    this._picker.variableTarget = this._variableTarget;
  }
  getMergedType(e) {
    return this._variableTarget;
  }
  hasCustomTypePicker(e) {
    return true;
  }
  getCustomSourcesForMergedType(e) {
    return [VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};

var SelectorFilter = class extends DefaultAddonType {
  static {
    __name(this, "SelectorFilter");
  }
  _section1 = null;
  get isFilter() {
    return true;
  }
  readIntParamsFromForm() {
    return [this._section1.numberValue, this._section1.option, this._section1.target];
  }
  readVariableIdsFromForm() {
    return [this._section1.finalizeSelection];
  }
  onEditStart(e) {
    let t = e.intParams;
    let r = e.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let a = t[0] ?? 0;
    let s = t[1] ?? 0;
    let o = t[2] ?? 0;
    if (s === 0) {
      r = WiredVariable.NO_VARIABLE_ID;
    } else {
      a = 1;
    }
    this._section1.init(e.wiredContext.roomVariablesList, r, o, s, a);
  }
  onEditInitialized() {
    this._section1.onEditInitialized();
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._section1 = e.createValueOrVariableSection(0, this.mergedSourceOptions(0), this.l("setfilter"), 1, 1e3);
    r.addElements(this._section1);
  }
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(e, t) {
    this._section1.target = t;
  }
  getMergedType(e) {
    return this._section1.target;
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
};

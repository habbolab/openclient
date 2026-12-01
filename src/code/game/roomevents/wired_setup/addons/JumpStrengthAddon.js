var JumpStrengthAddon = class extends DefaultAddonType {
  static {
    __name(this, "JumpStrengthAddon");
  }
  _section1 = null;
  get code() {
    return AddonCodes.JUMP_STRENGTH;
  }
  readIntParamsFromForm() {
    let e = [];
    e.push(this._section1.option);
    e.push(this._section1.numberValue);
    e.push(this._section1.target);
    return e;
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
    if (a === 0) {
      r = WiredVariable.NO_VARIABLE_ID;
    } else {
      s = 80;
    }
    this._section1.init(e.wiredContext.roomVariablesList, r, o, a, s);
  }
  onEditInitialized() {
    this._section1.onEditInitialized();
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._section1 = e.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.jump_strength}",
      -1e3,
      1e3,
    );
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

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
  onEditStart(triggerable) {
    let intParams = triggerable.intParams;
    let r = triggerable.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let a = intParams[0] ?? 0;
    let s = intParams[1] ?? 0;
    let o = intParams[2] ?? 0;
    if (a === 0) {
      r = WiredVariable.NO_VARIABLE_ID;
    } else {
      s = 80;
    }
    this._section1.init(triggerable.wiredContext.roomVariablesList, r, o, a, s);
  }
  onEditInitialized() {
    this._section1.onEditInitialized();
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._section1 = presetManager.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.jump_strength}",
      -1e3,
      1e3,
    );
    wiredUIBuilder.addElements(this._section1);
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

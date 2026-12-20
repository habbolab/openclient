var JumpStrengthAddon = class extends DefaultAddonType {
  static {
    __name(this, "JumpStrengthAddon");
  }
  _section1 = null;
  get code() {
    return AddonCodes.JUMP_STRENGTH;
  }
  readIntParamsFromForm() {
    let intParams = [];
    intParams.push(this._section1.option);
    intParams.push(this._section1.numberValue);
    intParams.push(this._section1.target);
    return intParams;
  }
  readVariableIdsFromForm() {
    return [this._section1.finalizeSelection];
  }
  onEditStart(triggerable) {
    let intParams = triggerable.intParams;
    let variableId = triggerable.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let option = intParams[0] ?? 0;
    let numberValue = intParams[1] ?? 0;
    let target = intParams[2] ?? 0;
    if (option === 0) {
      variableId = WiredVariable.NO_VARIABLE_ID;
    } else {
      numberValue = 80;
    }
    this._section1.init(triggerable.wiredContext.roomVariablesList, variableId, target, option, numberValue);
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
  mergedSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(index, target) {
    this._section1.target = target;
  }
  getMergedType(selectionIndex) {
    return this._section1.target;
  }
  getCustomSourcesForMergedType(selectionIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(selectionIndex) {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};

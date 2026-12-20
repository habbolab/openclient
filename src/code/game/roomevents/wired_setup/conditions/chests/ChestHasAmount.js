var ChestHasAmount = class extends DefaultConditionType {
  static {
    __name(this, "ChestHasAmount");
  }
  _comparisonSection = null;
  _amountSection = null;
  _compareRadioGroup = null;
  get code() {
    return ConditionCodes.CHEST_HAS_ITEMS;
  }
  readIntParamsFromForm() {
    return [
      this._amountSection.numberValue,
      this._amountSection.option,
      this._amountSection.target,
      this._compareRadioGroup.selected,
    ];
  }
  readVariableIdsFromForm() {
    return [this._amountSection.finalizeSelection];
  }
  onEditStart(triggerable) {
    let intParams = triggerable.intParams;
    let r = triggerable.variableIds[0];
    let a = intParams[0];
    let s = intParams[1];
    let o = intParams[2];
    if (s === 0) {
      r = WiredVariable.NO_VARIABLE_ID;
    } else {
      a = 1;
    }
    this._amountSection.init(triggerable.wiredContext.roomVariablesList, r, o, s, a);
    let d = intParams[3];
    this._compareRadioGroup.selected = d;
  }
  onEditInitialized() {
    this._amountSection.onEditInitialized();
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._compareRadioGroup = presetManager.createRadioGroup(
      [
        new RadioButtonParam(2, ">"),
        new RadioButtonParam(5, "\u2265"),
        new RadioButtonParam(1, "="),
        new RadioButtonParam(3, "\u2264"),
        new RadioButtonParam(0, "<"),
        new RadioButtonParam(4, "\u2260"),
      ],
      null,
      6,
    );
    this._comparisonSection = presetManager.createSection(this.l("comparison_selection"), this._compareRadioGroup);
    this._amountSection = presetManager.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      this.l("chest_compare_amount"),
      0,
      1e6,
    );
    wiredUIBuilder.addElements(this._comparisonSection, this._amountSection);
  }
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  furniSelectionTitle(e) {
    return "wiredfurni.params.sources.furni.title.chests";
  }
  mergedSelections() {
    return [[1, 0]];
  }
  setMergedType(e, t) {
    this._amountSection.target = t;
  }
  getMergedType(e) {
    return this._amountSection.target;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  getCustomSourcesForMergedType(e) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(e) {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
};

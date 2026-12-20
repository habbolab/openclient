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
    let variableId = triggerable.variableIds[0];
    let amount = intParams[0];
    let amountOption = intParams[1];
    let amountTarget = intParams[2];
    if (amountOption === 0) {
      variableId = WiredVariable.NO_VARIABLE_ID;
    } else {
      amount = 1;
    }
    this._amountSection.init(
      triggerable.wiredContext.roomVariablesList,
      variableId,
      amountTarget,
      amountOption,
      amount,
    );
    let compareMode = intParams[3];
    this._compareRadioGroup.selected = compareMode;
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
  mergedSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  furniSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.furni.title.chests";
  }
  mergedSelections() {
    return [[1, 0]];
  }
  setMergedType(selectionIndex, mergedType) {
    this._amountSection.target = mergedType;
  }
  getMergedType(selectionIndex) {
    return this._amountSection.target;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  getCustomSourcesForMergedType(selectionIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(selectionIndex) {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
};

var InitiateTransaction = class extends DefaultActionType {
  static {
    __name(this, "InitiateTransaction");
  }
  _transactionMode = null;
  _amountSection = null;
  _timeoutCheckbox = null;
  _timeoutInput = null;
  get code() {
    return ActionTypeCodes.INITIATE_TRANSACTION;
  }
  readIntParamsFromForm() {
    return [
      this._transactionMode.selected,
      this._amountSection.numberValue,
      this._amountSection.option,
      this._amountSection.target,
      this._timeoutCheckbox.get(0).selected ? 1 : 0,
      this._timeoutInput.value,
    ];
  }
  readVariableIdsFromForm() {
    return [this._amountSection.finalizeSelection];
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  onEditStart(triggerable) {
    let variableId = triggerable.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let int = triggerable.getInt(0);
    this._transactionMode.selected = int;
    let amount = triggerable.getInt(1);
    let option = triggerable.getInt(2);
    let variableTarget = triggerable.getInt(3);
    if (option === 0) {
      variableId = WiredVariable.NO_VARIABLE_ID;
    } else {
      amount = 1;
    }
    this._amountSection.init(triggerable.wiredContext.roomVariablesList, variableId, variableTarget, option, amount);
    this._timeoutCheckbox.get(0).selected = triggerable.getBoolean(4);
    this._timeoutInput.value = triggerable.getInt(5);
    this.onModeChange(int);
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._transactionMode = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.contract.mode.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.contract.mode.1}"),
        new RadioButtonParam(2, "${wiredfurni.params.contract.mode.2}"),
      ],
      this.onModeChange,
    );
    let section = presetManager.createSection("${wiredfurni.params.contract.mode}", this._transactionMode);
    this._amountSection = presetManager.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.contract.multiplier_selection}",
      1,
      500,
    );
    this._timeoutInput = presetManager.createNamedNumberInput(
      new NumberInputParam(300, 30, 3600),
      "${wiredfurni.params.contract.timeout.selection}",
    );
    let checkboxOptionParam = new CheckboxOptionParam("${wiredfurni.params.contract.timeout.desc}");
    checkboxOptionParam.extra2 = this._timeoutInput;
    this._timeoutCheckbox = presetManager.createCheckboxGroup([checkboxOptionParam]);
    let timeoutSection = presetManager.createSection("${wiredfurni.params.contract.timeout}", this._timeoutCheckbox);
    wiredUIBuilder.addElements(section, this._amountSection, timeoutSection);
  }
  onEditInitialized() {
    this._amountSection.onEditInitialized();
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return sourceType === WiredInputSourcePicker.MERGED_SOURCE && selectionIndex === 0
      ? this._amountSection.disabled
      : false;
  }
  mergedSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  furniSelectionTitle(selectionIndex) {
    return selectionIndex === 0
      ? "wiredfurni.params.sources.furni.title.chests"
      : "wiredfurni.params.sources.furni.title.contracts";
  }
  mergedSelections() {
    return [[2, 1]];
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
  onModeChange = __name((mode) => {
    let isAutoMultiplier = mode === TradeRequirementRulesType.AUTO_MULTIPLIER;
    let isNoMultiplier = mode === TradeRequirementRulesType.NO_MULTIPLIER;
    this._amountSection.sectionTitle = isAutoMultiplier
      ? "${wiredfurni.params.contract.multiplier_selection2}"
      : "${wiredfurni.params.contract.multiplier_selection}";
    this._amountSection.disabled = isNoMultiplier;
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
  }, "onModeChange");
};

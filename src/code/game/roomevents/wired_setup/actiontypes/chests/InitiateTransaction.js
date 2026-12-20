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
    let t = triggerable.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let int = triggerable.getInt(0);
    this._transactionMode.selected = int;
    let a = triggerable.getInt(1);
    let int2 = triggerable.getInt(2);
    let int3 = triggerable.getInt(3);
    if (int2 === 0) {
      t = WiredVariable.NO_VARIABLE_ID;
    } else {
      a = 1;
    }
    this._amountSection.init(triggerable.wiredContext.roomVariablesList, t, int3, int2, a);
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
    let section2 = presetManager.createSection("${wiredfurni.params.contract.timeout}", this._timeoutCheckbox);
    wiredUIBuilder.addElements(section, this._amountSection, section2);
  }
  onEditInitialized() {
    this._amountSection.onEditInitialized();
  }
  isInputSourceDisabled(e, t) {
    return t === WiredInputSourcePicker.MERGED_SOURCE && e === 0 ? this._amountSection.disabled : false;
  }
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  furniSelectionTitle(e) {
    return e === 0 ? "wiredfurni.params.sources.furni.title.chests" : "wiredfurni.params.sources.furni.title.contracts";
  }
  mergedSelections() {
    return [[2, 1]];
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
  onModeChange = __name((e) => {
    let t = e === TradeRequirementRulesType.AUTO_MULTIPLIER;
    let r = e === TradeRequirementRulesType.NO_MULTIPLIER;
    this._amountSection.sectionTitle = t
      ? "${wiredfurni.params.contract.multiplier_selection2}"
      : "${wiredfurni.params.contract.multiplier_selection}";
    this._amountSection.disabled = r;
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
  }, "onModeChange");
};

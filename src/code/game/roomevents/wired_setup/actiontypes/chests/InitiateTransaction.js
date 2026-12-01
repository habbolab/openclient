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
  onEditStart(e) {
    let t = e.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let r = e.getInt(0);
    this._transactionMode.selected = r;
    let a = e.getInt(1);
    let s = e.getInt(2);
    let o = e.getInt(3);
    if (s === 0) {
      t = WiredVariable.NO_VARIABLE_ID;
    } else {
      a = 1;
    }
    this._amountSection.init(e.wiredContext.roomVariablesList, t, o, s, a);
    this._timeoutCheckbox.get(0).selected = e.getBoolean(4);
    this._timeoutInput.value = e.getInt(5);
    this.onModeChange(r);
  }
  buildInputs(e, t, r) {
    this._transactionMode = e.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.contract.mode.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.contract.mode.1}"),
        new RadioButtonParam(2, "${wiredfurni.params.contract.mode.2}"),
      ],
      this.onModeChange,
    );
    let a = e.createSection("${wiredfurni.params.contract.mode}", this._transactionMode);
    this._amountSection = e.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.contract.multiplier_selection}",
      1,
      500,
    );
    this._timeoutInput = e.createNamedNumberInput(
      new NumberInputParam(300, 30, 3600),
      "${wiredfurni.params.contract.timeout.selection}",
    );
    let s = new CheckboxOptionParam("${wiredfurni.params.contract.timeout.desc}");
    s.extra2 = this._timeoutInput;
    this._timeoutCheckbox = e.createCheckboxGroup([s]);
    let o = e.createSection("${wiredfurni.params.contract.timeout}", this._timeoutCheckbox);
    r.addElements(a, this._amountSection, o);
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

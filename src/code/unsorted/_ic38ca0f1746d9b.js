var _ic38ca0f1746d9b = class _ic38ca0f1746d9b extends DefaultActionType {
  static {
    __name(this, "_ic38ca0f1746d9b");
  }
  _picker = null;
  _operationDropdown = null;
  _section1 = null;
  _section2 = null;
  _section3 = null;
  _variableTarget = 0;
  get code() {
    return ActionTypeCodes.CHANGE_VARIABLE;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    let a = new SourceTypeSelectorParam(this.mergedSourceOptions(0), this.createSourceTypeListener(0));
    this._picker = e.createVariablePicker(_ic38ca0f1746d9b.variableSelectionFilter1);
    this._section1 = e.createSection(this.l("variables.variable_selection"), this._picker, new SectionParam(a));
    this._operationDropdown = e.createDropdown(
      new DropdownParam(
        this.l("variables.operation.tooltip"),
        _ic38ca0f1746d9b.operatorOptions(this.roomEvents.localization),
        this.onChangeOperator,
        this.l("variables.operation.advanced"),
      ),
    );
    this._section2 = e.createSection(this.l("variables.operation"), this._operationDropdown);
    this._section3 = e.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      this.l("variables.reference_value"),
      -2147483648,
      2147483647,
      true,
    );
    r.addElements(this._section1, this._section2, this._section3);
  }
  onEditStart(e) {
    let t = e.intParams;
    let r = e.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let a = e.variableIds[1] ?? WiredVariable.NO_VARIABLE_ID;
    this._variableTarget = t[0] ?? 0;
    let s = t[1] ?? 0;
    let o = t[2] ?? 0;
    let d = t[4] ?? 0;
    let c = t[5] ?? 0;
    let f = t.length > 6 && t[6] !== 0;
    this._picker.init(e.wiredContext.roomVariablesList, r, this._variableTarget);
    if (o === 0) {
      a = WiredVariable.NO_VARIABLE_ID;
    } else {
      d = 0;
    }
    this._section3.init(e.wiredContext.roomVariablesList, a, c, o, d, this._variableTarget, f);
    this._operationDropdown.selectedId = s;
    this.onChangeOperator(this._operationDropdown.selected);
  }
  onEditInitialized() {
    this._section1.getSourceTypeSelector().select(this._variableTarget);
    this._section3.onEditInitialized();
  }
  readIntParamsFromForm() {
    let e = [];
    e.push(this._variableTarget);
    e.push(this._operationDropdown.selectedId);
    e.push(this.requiresOperand() ? this._section3.option : 0);
    RoomEventsUtil.pushIntAsLong(e, this._section3.numberValue);
    e.push(this._section3.target);
    e.push(
      this.requiresOperand() &&
        this._section3.option === ValueOrVariableSection.OPTION_VARIABLE &&
        this._section3.referenceVariableOnTarget
        ? 1
        : 0,
    );
    return e;
  }
  readVariableIdsFromForm() {
    return [this._picker.finalizeSelection, this._section3.finalizeSelection];
  }
  isInputSourceDisabled(e, t) {
    return t === WiredInputSourcePicker.MERGED_SOURCE && e === 1
      ? !this.requiresOperand() || this._section3.referenceVariableOnTarget
      : false;
  }
  mergedSelectionTitle(e) {
    return e === 0
      ? "wiredfurni.params.sources.merged.title.variables_destination"
      : "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [
      [0, 0],
      [1, 1],
    ];
  }
  setMergedType(e, t) {
    if (e === 0) {
      this._variableTarget = t;
      this._picker.variableTarget = this._variableTarget;
      this._section3.primaryTarget = this._variableTarget;
    } else {
      this._section3.target = t;
    }
  }
  getMergedType(e) {
    return e === 0 ? this._variableTarget : this._section3.target;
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
  get forceHidePickFurniInstructions() {
    return true;
  }
  requiresOperand() {
    return _ic38ca0f1746d9b._rcb04905972033c(this._operationDropdown.selectedId);
  }
  static _rcb04905972033c(e) {
    return e !== 103 && e !== 60 && e !== 110;
  }
  onChangeOperator = __name((...e) => {
    this._section3.disabled = !this.requiresOperand();
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
  }, "onChangeOperator");
  static operatorOptions(e) {
    let t = [];
    for (let r = 0; r < 7; r += 1) this.pushOption(t, r);
    this.pushOption(t, 40, true);
    this.pushOption(t, 41, true);
    this.pushOption(t, 50, true);
    this.pushOption(t, 60, true);
    for (let r = 100; r < 106; r += 1) this.pushOption(t, r, true);
    this.pushOption(t, 110, true);
    this.pushOption(t, 115, true);
    this.pushOption(t, 116, true);
    this.pushOption(t, 117, true);
    this.pushOption(t, 118, true);
    for (let r = 111; r <= 114; r++) this.pushOption(t, r, true);
    for (let r = 119; r <= 122; r++) this.pushOption(t, r, true);
    return t;
  }
  static pushOption(e, t, r = false) {
    e.push(new ExpandableDropdownOption(t, "${wiredfurni.params.variables.operation." + t + "}", r));
    return e;
  }
  static variableSelectionFilter1(e) {
    return e.canWriteValue;
  }
};

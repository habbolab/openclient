var ChangeVariable = class ChangeVariable extends DefaultActionType {
  static {
    __name(this, "ChangeVariable");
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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let sourceTypeSelectorParam = new SourceTypeSelectorParam(
      this.mergedSourceOptions(0),
      this.createSourceTypeListener(0),
    );
    this._picker = presetManager.createVariablePicker(ChangeVariable.variableSelectionFilter1);
    this._section1 = presetManager.createSection(
      this.l("variables.variable_selection"),
      this._picker,
      new SectionParam(sourceTypeSelectorParam),
    );
    this._operationDropdown = presetManager.createDropdown(
      new DropdownParam(
        this.l("variables.operation.tooltip"),
        ChangeVariable.operatorOptions(this.roomEvents.localization),
        this.onChangeOperator,
        this.l("variables.operation.advanced"),
      ),
    );
    this._section2 = presetManager.createSection(this.l("variables.operation"), this._operationDropdown);
    this._section3 = presetManager.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      this.l("variables.reference_value"),
      -2147483648,
      2147483647,
      true,
    );
    wiredUIBuilder.addElements(this._section1, this._section2, this._section3);
  }
  onEditStart(triggerable) {
    let intParams = triggerable.intParams;
    let r = triggerable.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let a = triggerable.variableIds[1] ?? WiredVariable.NO_VARIABLE_ID;
    this._variableTarget = intParams[0] ?? 0;
    let s = intParams[1] ?? 0;
    let o = intParams[2] ?? 0;
    let d = intParams[4] ?? 0;
    let c = intParams[5] ?? 0;
    let f = intParams.length > 6 && intParams[6] !== 0;
    this._picker.init(triggerable.wiredContext.roomVariablesList, r, this._variableTarget);
    if (o === 0) {
      a = WiredVariable.NO_VARIABLE_ID;
    } else {
      d = 0;
    }
    this._section3.init(triggerable.wiredContext.roomVariablesList, a, c, o, d, this._variableTarget, f);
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
  setMergedType(e, variableTarget) {
    if (e === 0) {
      this._variableTarget = variableTarget;
      this._picker.variableTarget = this._variableTarget;
      this._section3.primaryTarget = this._variableTarget;
    } else {
      this._section3.target = variableTarget;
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
    return ChangeVariable._rcb04905972033c(this._operationDropdown.selectedId);
  }
  static _rcb04905972033c(e) {
    return e !== 103 && e !== 60 && e !== 110;
  }
  onChangeOperator = __name((...e) => {
    this._section3.disabled = !this.requiresOperand();
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
  }, "onChangeOperator");
  static operatorOptions(localizationManager) {
    let t = [];
    for (let i = 0; i < 7; i += 1) this.pushOption(t, i);
    this.pushOption(t, 40, true);
    this.pushOption(t, 41, true);
    this.pushOption(t, 50, true);
    this.pushOption(t, 60, true);
    for (let i = 100; i < 106; i += 1) this.pushOption(t, i, true);
    this.pushOption(t, 110, true);
    this.pushOption(t, 115, true);
    this.pushOption(t, 116, true);
    this.pushOption(t, 117, true);
    this.pushOption(t, 118, true);
    for (let i = 111; i <= 114; i++) this.pushOption(t, i, true);
    for (let i = 119; i <= 122; i++) this.pushOption(t, i, true);
    return t;
  }
  static pushOption(e, t, r = false) {
    e.push(new ExpandableDropdownOption(t, "${wiredfurni.params.variables.operation." + t + "}", r));
    return e;
  }
  static variableSelectionFilter1(wiredVariable) {
    return wiredVariable.canWriteValue;
  }
};

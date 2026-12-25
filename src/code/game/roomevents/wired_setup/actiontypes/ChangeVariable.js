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
    let variableId = triggerable.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let referenceVariableId = triggerable.variableIds[1] ?? WiredVariable.NO_VARIABLE_ID;
    this._variableTarget = intParams[0] ?? 0;
    let operationId = intParams[1] ?? 0;
    let referenceOption = intParams[2] ?? 0;
    let referenceNumber = intParams[4] ?? 0;
    let referenceTarget = intParams[5] ?? 0;
    let referenceOnTarget = intParams.length > 6 && intParams[6] !== 0;
    this._picker.init(triggerable.wiredContext.roomVariablesList, variableId, this._variableTarget);
    if (referenceOption === 0) {
      referenceVariableId = WiredVariable.NO_VARIABLE_ID;
    } else {
      referenceNumber = 0;
    }
    this._section3.init(
      triggerable.wiredContext.roomVariablesList,
      referenceVariableId,
      referenceTarget,
      referenceOption,
      referenceNumber,
      this._variableTarget,
      referenceOnTarget,
    );
    this._operationDropdown.selectedId = operationId;
    this.onChangeOperator(this._operationDropdown.selected);
  }
  onEditInitialized() {
    this._section1.getSourceTypeSelector().select(this._variableTarget);
    this._section3.onEditInitialized();
  }
  readIntParamsFromForm() {
    let intParams = [];
    intParams.push(this._variableTarget);
    intParams.push(this._operationDropdown.selectedId);
    intParams.push(this.requiresOperand() ? this._section3.option : 0);
    RoomEventsUtil.pushIntAsLong(intParams, this._section3.numberValue);
    intParams.push(this._section3.target);
    intParams.push(
      this.requiresOperand() &&
        this._section3.option === ValueOrVariableSection.OPTION_VARIABLE &&
        this._section3.referenceVariableOnTarget
        ? 1
        : 0,
    );
    return intParams;
  }
  readVariableIdsFromForm() {
    return [this._picker.finalizeSelection, this._section3.finalizeSelection];
  }
  isInputSourceDisabled(mergedIndex, sourceType) {
    return sourceType === WiredInputSourcePicker.MERGED_SOURCE && mergedIndex === 1
      ? !this.requiresOperand() || this._section3.referenceVariableOnTarget
      : false;
  }
  mergedSelectionTitle(mergedIndex) {
    return mergedIndex === 0
      ? "wiredfurni.params.sources.merged.title.variables_destination"
      : "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [
      [0, 0],
      [1, 1],
    ];
  }
  setMergedType(mergedIndex, variableTarget) {
    if (mergedIndex === 0) {
      this._variableTarget = variableTarget;
      this._picker.variableTarget = this._variableTarget;
      this._section3.primaryTarget = this._variableTarget;
    } else {
      this._section3.target = variableTarget;
    }
  }
  getMergedType(mergedIndex) {
    return mergedIndex === 0 ? this._variableTarget : this._section3.target;
  }
  getCustomSourcesForMergedType(mergedIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(mergedIndex) {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  requiresOperand() {
    return ChangeVariable.operationRequiresOperand(this._operationDropdown.selectedId);
  }
  static operationRequiresOperand(operationId) {
    return operationId !== 103 && operationId !== 60 && operationId !== 110;
  }
  onChangeOperator = __name((...args) => {
    this._section3.disabled = !this.requiresOperand();
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
  }, "onChangeOperator");
  static operatorOptions(localizationManager) {
    let options = [];
    for (let i = 0; i < 7; i += 1) this.pushOption(options, i);
    this.pushOption(options, 40, true);
    this.pushOption(options, 41, true);
    this.pushOption(options, 50, true);
    this.pushOption(options, 60, true);
    for (let i = 100; i < 106; i += 1) this.pushOption(options, i, true);
    this.pushOption(options, 110, true);
    this.pushOption(options, 115, true);
    this.pushOption(options, 116, true);
    this.pushOption(options, 117, true);
    this.pushOption(options, 118, true);
    for (let i = 111; i <= 114; i++) this.pushOption(options, i, true);
    for (let i = 119; i <= 122; i++) this.pushOption(options, i, true);
    return options;
  }
  static pushOption(options, operationId, advanced = false) {
    options.push(
      new ExpandableDropdownOption(
        operationId,
        "${wiredfurni.params.variables.operation." + operationId + "}",
        advanced,
      ),
    );
    return options;
  }
  static variableSelectionFilter1(wiredVariable) {
    return wiredVariable.canWriteValue;
  }
};

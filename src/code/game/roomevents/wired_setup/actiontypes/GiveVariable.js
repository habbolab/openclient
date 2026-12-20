var GiveVariable = class GiveVariable extends DefaultActionType {
  static {
    __name(this, "GiveVariable");
  }
  _picker = null;
  _overrideVariable = null;
  _initialValue = null;
  _section1 = null;
  _variableTarget = 0;
  get code() {
    return ActionTypeCodes.GIVE_VARIABLE;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let sourceTypeSelectorParam = new SourceTypeSelectorParam(
      this.mergedSourceOptions(0),
      this.createSourceTypeListener(0),
    );
    this._picker = presetManager.createVariablePicker(GiveVariable.variableSelectionFilter, this.onVariableSelected);
    this._overrideVariable = presetManager.createCheckboxOption(
      new CheckboxOptionParam(this.l("variables.value_settings.override_existing")),
    );
    let simpleListView = presetManager.createSimpleListView(true, [this._picker, this._overrideVariable]);
    this._section1 = presetManager.createSection(
      this.l("variables.variable_selection"),
      simpleListView,
      new SectionParam(sourceTypeSelectorParam),
    );
    this._initialValue = presetManager.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      this.l("variables.value_settings.initial_value"),
      -2147483648,
      2147483647,
      true,
    );
    wiredUIBuilder.addElements(this._section1, this._initialValue);
  }
  onEditStart(triggerable) {
    let intParams = triggerable.intParams;
    let variableId = triggerable.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let referenceVariableId = triggerable.variableIds[1] ?? null;
    this._variableTarget = intParams[0] ?? 0;
    let numberValue = intParams[2] ?? 0;
    let overrideExisting = (intParams[3] ?? 0) !== 0;
    let valueOption = intParams[4] ?? 0;
    let valueTarget = intParams[5] ?? 0;
    let referenceOnTarget = intParams[6] !== 0;
    this._picker.init(triggerable.wiredContext.roomVariablesList, variableId, this._variableTarget);
    if (valueOption === ValueOrVariableSection.OPTION_LITERAL) {
      referenceVariableId = WiredVariable.NO_VARIABLE_ID;
    } else {
      numberValue = 0;
    }
    let selected = this._picker.selected;
    if (selected == null || !selected.canWriteValue) {
      numberValue = 0;
    }
    this.onVariableSelected(selected);
    this._overrideVariable.selected = overrideExisting;
    this._initialValue.init(
      triggerable.wiredContext.roomVariablesList,
      referenceVariableId,
      valueTarget,
      valueOption,
      numberValue,
      this._variableTarget,
      referenceOnTarget,
    );
  }
  onEditInitialized() {
    this._section1.getSourceTypeSelector().select(this._variableTarget);
    this._initialValue.onEditInitialized();
  }
  readIntParamsFromForm() {
    let intParams = [];
    intParams.push(this._variableTarget);
    RoomEventsUtil.pushIntAsLong(intParams, this._initialValue.numberValue);
    intParams.push(this._overrideVariable.selected ? 1 : 0);
    intParams.push(
      this._initialValue.option,
      this._initialValue.target,
      this._initialValue.option === ValueOrVariableSection.OPTION_VARIABLE &&
        this._initialValue.referenceVariableOnTarget
        ? 1
        : 0,
    );
    return intParams;
  }
  readVariableIdsFromForm() {
    return [
      this._picker.finalizeSelection,
      this._initialValue.option === ValueOrVariableSection.OPTION_VARIABLE
        ? this._initialValue.finalizeSelection
        : WiredVariable.NO_VARIABLE_ID,
    ];
  }
  mergedSelectionTitle(selectionIndex) {
    return selectionIndex === 0
      ? "wiredfurni.params.sources.merged.title.variables_destination"
      : "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [
      [0, 0],
      [1, 1],
    ];
  }
  setMergedType(selectionIndex, variableTarget) {
    variableTarget |= 0;
    if ((selectionIndex | 0) === 0) {
      this._variableTarget = variableTarget;
      this._picker.variableTarget = variableTarget;
      this._initialValue.primaryTarget = variableTarget;
    } else {
      this._initialValue.target = variableTarget;
    }
  }
  getCustomSourcesForMergedType(selectionIndex) {
    return (selectionIndex | 0) === 0
      ? [VariableExtraSourceTypes.CONTEXT_SOURCE]
      : [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(selectionIndex) {
    return true;
  }
  getMergedType(selectionIndex) {
    return (selectionIndex | 0) === 0 ? this._variableTarget : this._initialValue.target;
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return (
      sourceType === WiredInputSourcePicker.MERGED_SOURCE &&
      selectionIndex === 1 &&
      (this._initialValue.disabled || this._initialValue.referenceVariableOnTarget)
    );
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  static variableSelectionFilter(wiredVariable) {
    return wiredVariable.canCreateAndDelete;
  }
  onVariableSelected = __name((variable) => {
    this._initialValue.disabled = variable == null || !variable.hasValue;
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
  }, "onVariableSelected");
};

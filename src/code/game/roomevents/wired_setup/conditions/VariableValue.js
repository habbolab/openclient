var VariableValue = class VariableValue extends DefaultConditionType {
  static {
    __name(this, "VariableValue");
  }
  _picker = null;
  _comparisonOperatorGroup = null;
  _section1 = null;
  _section2 = null;
  _section3 = null;
  _variableTarget = 0;
  get code() {
    return ConditionCodes.VARIABLE_VALUE;
  }
  readIntParamsFromForm() {
    let intParams = [];
    intParams.push(this._variableTarget);
    intParams.push(this._comparisonOperatorGroup.selected);
    intParams.push(this._section3.option);
    RoomEventsUtil.pushIntAsLong(intParams, this._section3.numberValue);
    intParams.push(this._section3.target);
    intParams.push(
      this._section3.option === ValueOrVariableSection.OPTION_VARIABLE && this._section3.referenceVariableOnTarget
        ? 1
        : 0,
    );
    return intParams;
  }
  readVariableIdsFromForm() {
    return [this._picker.finalizeSelection, this._section3.finalizeSelection];
  }
  onEditStart(triggerable) {
    let intParams = triggerable.intParams;
    let referenceVariableId = triggerable.variableIds[1];
    let variableId = triggerable.variableIds[0];
    this._variableTarget = intParams[0];
    let comparison = intParams[1];
    let valueOption = intParams[2];
    let numberValue = intParams[4];
    let valueTarget = intParams[5];
    let referenceOnTarget = intParams.length > 6 && intParams[6] !== 0;
    this._picker.init(triggerable.wiredContext.roomVariablesList, variableId, this._variableTarget);
    this._comparisonOperatorGroup.selected = comparison;
    if (valueOption === 0) {
      referenceVariableId = WiredVariable.NO_VARIABLE_ID;
    } else {
      numberValue = 0;
    }
    this._section3.init(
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
    this._section3.onEditInitialized();
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return sourceType === WiredInputSourcePicker.MERGED_SOURCE && selectionIndex === 1
      ? this._section3.referenceVariableOnTarget
      : false;
  }
  static variableSelectionFilter(variable) {
    return variable.hasValue;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let sourceTypeSelectorParam = new SourceTypeSelectorParam(
      this.mergedSourceOptions(0),
      this.createSourceTypeListener(0),
    );
    this._picker = presetManager.createVariablePicker(VariableValue.variableSelectionFilter);
    this._section1 = presetManager.createSection(
      this.l("variables.variable_selection"),
      this._picker,
      new SectionParam(sourceTypeSelectorParam),
    );
    this._comparisonOperatorGroup = presetManager.createRadioGroup(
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
    this._section2 = presetManager.createSection(this.l("comparison_selection"), this._comparisonOperatorGroup);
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
  mergedSelectionTitle(selectionIndex) {
    return selectionIndex === 0
      ? "wiredfurni.params.sources.merged.title.variables"
      : "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [
      [0, 0],
      [1, 1],
    ];
  }
  setMergedType(selectionIndex, variableTarget) {
    if (selectionIndex === 0) {
      this._variableTarget = variableTarget;
      this._picker.variableTarget = this._variableTarget;
      this._section3.primaryTarget = this._variableTarget;
    } else {
      this._section3.target = variableTarget;
    }
  }
  getMergedType(selectionIndex) {
    return selectionIndex === 0 ? this._variableTarget : this._section3.target;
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
  get forceHidePickFurniInstructions() {
    return true;
  }
};

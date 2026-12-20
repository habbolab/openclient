var WithVariable = class WithVariable extends DefaultSelectorType {
  static {
    __name(this, "WithVariable");
  }
  _section1 = null;
  _picker = null;
  _section2 = null;
  _selectByValue = null;
  _section3 = null;
  _comparisonOperatorGroup = null;
  _section4 = null;
  readIntParamsFromForm() {
    let intParams = [];
    intParams.push(this._comparisonOperatorGroup.selected);
    intParams.push(this._selectByValue.selected ? this._section4.option + 1 : 0);
    RoomEventsUtil.pushIntAsLong(intParams, this._section4.numberValue);
    intParams.push(this._section4.target);
    intParams.push(
      this._selectByValue.selected &&
        this._section4.option === ValueOrVariableSection.OPTION_VARIABLE &&
        this._section4.referenceVariableOnTarget
        ? 1
        : 0,
    );
    return intParams;
  }
  readVariableIdsFromForm() {
    return [this._picker.finalizeSelection, this._section4.finalizeSelection];
  }
  get variableSource() {
    return -1;
  }
  onEditStart(triggerable) {
    let intParams = triggerable.intParams;
    let variableId = triggerable.variableIds[0];
    let referenceVariableId = triggerable.variableIds[1];
    let comparisonOperator = intParams[0];
    let valueMode = intParams[1];
    let literalValue = intParams[3];
    let variableTarget = intParams[4];
    let referenceOnTarget = intParams.length > 5 && intParams[5] !== 0;
    this._picker.init(triggerable.wiredContext.roomVariablesList, variableId, this.variableSource);
    this._comparisonOperatorGroup.selected = comparisonOperator;
    if (valueMode === 0 || this._picker.selected == null || !this._picker.selected.hasValue) {
      referenceVariableId = WiredVariable.NO_VARIABLE_ID;
      literalValue = 0;
      valueMode = 0;
      this._selectByValue.selected = false;
    } else {
      if (valueMode === 1) {
        referenceVariableId = WiredVariable.NO_VARIABLE_ID;
        this._selectByValue.selected = true;
      } else {
        literalValue = 0;
        this._selectByValue.selected = true;
      }
    }
    this._section4.init(
      triggerable.wiredContext.roomVariablesList,
      referenceVariableId,
      variableTarget,
      valueMode - 1,
      literalValue,
      this.variableSource,
      referenceOnTarget,
    );
    this.setValueSelectionVisibility(this._picker.selected != null && this._picker.selected.hasValue && valueMode > 0);
    this.onVariableSelected(this._picker.selected);
  }
  onEditInitialized() {
    this._section4.onEditInitialized();
  }
  isInputSourceDisabled(index, sourceType) {
    return sourceType === WiredInputSourcePicker.MERGED_SOURCE && index === 0
      ? this._section2.disabled || !this._selectByValue.selected || this._section4.referenceVariableOnTarget
      : false;
  }
  onVariableSelected = __name((variable) => {
    let hasValue = variable != null && variable.hasValue;
    this._section2.disabled = !hasValue;
    this.setValueSelectionVisibility(hasValue && this._selectByValue.selected);
  }, "onVariableSelected");
  setValueSelectionVisibility(visible) {
    this._section3.disabled = !visible;
    this._section4.disabled = !visible;
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
  }
  onSelectByValueChange = __name((option, selected) => {
    this.setValueSelectionVisibility(selected);
  }, "onSelectByValueChange");
  static variableSelectionFilter(variable) {
    return true;
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._picker = presetManager.createVariablePicker(WithVariable.variableSelectionFilter, this.onVariableSelected);
    this._section1 = presetManager.createSection(this.l("variables.variable_selection"), this._picker);
    let checkboxGroup = presetManager.createCheckboxGroup(
      [new CheckboxOptionParam(this.l("variables.value_settings.select_by_value"))],
      this.onSelectByValueChange,
    );
    this._selectByValue = checkboxGroup.get(0);
    this._section2 = presetManager.createSection(this.l("choose_type"), this._selectByValue);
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
    this._section3 = presetManager.createSection(this.l("comparison_selection"), this._comparisonOperatorGroup);
    this._section4 = presetManager.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      this.l("variables.reference_value"),
      -2147483648,
      2147483647,
      true,
    );
    wiredUIBuilder.addElements(this._section1, this._section2, this._section3, this._section4);
  }
  mergedSelectionTitle(index) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(index, type) {
    this._section4.target = type;
  }
  getMergedType(index) {
    return this._section4.target;
  }
  getCustomSourcesForMergedType(index) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(index) {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};

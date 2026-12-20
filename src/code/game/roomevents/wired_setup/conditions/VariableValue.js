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
    let e = [];
    e.push(this._variableTarget);
    e.push(this._comparisonOperatorGroup.selected);
    e.push(this._section3.option);
    RoomEventsUtil.pushIntAsLong(e, this._section3.numberValue);
    e.push(this._section3.target);
    e.push(
      this._section3.option === ValueOrVariableSection.OPTION_VARIABLE && this._section3.referenceVariableOnTarget
        ? 1
        : 0,
    );
    return e;
  }
  readVariableIdsFromForm() {
    return [this._picker.finalizeSelection, this._section3.finalizeSelection];
  }
  onEditStart(triggerable) {
    let intParams = triggerable.intParams;
    let r = triggerable.variableIds[1];
    let a = triggerable.variableIds[0];
    this._variableTarget = intParams[0];
    let s = intParams[1];
    let o = intParams[2];
    let d = intParams[4];
    let c = intParams[5];
    let f = intParams.length > 6 && intParams[6] !== 0;
    this._picker.init(triggerable.wiredContext.roomVariablesList, a, this._variableTarget);
    this._comparisonOperatorGroup.selected = s;
    if (o === 0) {
      r = WiredVariable.NO_VARIABLE_ID;
    } else {
      d = 0;
    }
    this._section3.init(triggerable.wiredContext.roomVariablesList, r, c, o, d, this._variableTarget, f);
  }
  onEditInitialized() {
    this._section1.getSourceTypeSelector().select(this._variableTarget);
    this._section3.onEditInitialized();
  }
  isInputSourceDisabled(e, t) {
    return t === WiredInputSourcePicker.MERGED_SOURCE && e === 1 ? this._section3.referenceVariableOnTarget : false;
  }
  static variableSelectionFilter(e) {
    return e.hasValue;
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
  mergedSelectionTitle(e) {
    return e === 0
      ? "wiredfurni.params.sources.merged.title.variables"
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
};

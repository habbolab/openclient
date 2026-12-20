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
    let r = triggerable.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let a = triggerable.variableIds[1] ?? null;
    this._variableTarget = intParams[0] ?? 0;
    let s = intParams[2] ?? 0;
    let o = (intParams[3] ?? 0) !== 0;
    let d = intParams[4] ?? 0;
    let c = intParams[5] ?? 0;
    let f = intParams[6] !== 0;
    this._picker.init(triggerable.wiredContext.roomVariablesList, r, this._variableTarget);
    if (d === ValueOrVariableSection.OPTION_LITERAL) {
      a = WiredVariable.NO_VARIABLE_ID;
    } else {
      s = 0;
    }
    let selected = this._picker.selected;
    if (selected == null || !selected.canWriteValue) {
      s = 0;
    }
    this.onVariableSelected(selected);
    this._overrideVariable.selected = o;
    this._initialValue.init(triggerable.wiredContext.roomVariablesList, a, c, d, s, this._variableTarget, f);
  }
  onEditInitialized() {
    this._section1.getSourceTypeSelector().select(this._variableTarget);
    this._initialValue.onEditInitialized();
  }
  readIntParamsFromForm() {
    let e = [];
    e.push(this._variableTarget);
    RoomEventsUtil.pushIntAsLong(e, this._initialValue.numberValue);
    e.push(this._overrideVariable.selected ? 1 : 0);
    e.push(
      this._initialValue.option,
      this._initialValue.target,
      this._initialValue.option === ValueOrVariableSection.OPTION_VARIABLE &&
        this._initialValue.referenceVariableOnTarget
        ? 1
        : 0,
    );
    return e;
  }
  readVariableIdsFromForm() {
    return [
      this._picker.finalizeSelection,
      this._initialValue.option === ValueOrVariableSection.OPTION_VARIABLE
        ? this._initialValue.finalizeSelection
        : WiredVariable.NO_VARIABLE_ID,
    ];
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
    variableTarget |= 0;
    if ((e | 0) === 0) {
      this._variableTarget = variableTarget;
      this._picker.variableTarget = variableTarget;
      this._initialValue.primaryTarget = variableTarget;
    } else {
      this._initialValue.target = variableTarget;
    }
  }
  getCustomSourcesForMergedType(e) {
    return (e | 0) === 0
      ? [VariableExtraSourceTypes.CONTEXT_SOURCE]
      : [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(e) {
    return true;
  }
  getMergedType(e) {
    return (e | 0) === 0 ? this._variableTarget : this._initialValue.target;
  }
  isInputSourceDisabled(e, t) {
    return (
      t === WiredInputSourcePicker.MERGED_SOURCE &&
      e === 1 &&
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
  onVariableSelected = __name((e) => {
    this._initialValue.disabled = e == null || !e.hasValue;
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
  }, "onVariableSelected");
};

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
    let e = [];
    e.push(this._comparisonOperatorGroup.selected);
    e.push(this._selectByValue.selected ? this._section4.option + 1 : 0);
    RoomEventsUtil.pushIntAsLong(e, this._section4.numberValue);
    e.push(this._section4.target);
    e.push(
      this._selectByValue.selected &&
        this._section4.option === ValueOrVariableSection.OPTION_VARIABLE &&
        this._section4.referenceVariableOnTarget
        ? 1
        : 0,
    );
    return e;
  }
  readVariableIdsFromForm() {
    return [this._picker.finalizeSelection, this._section4.finalizeSelection];
  }
  get variableSource() {
    return -1;
  }
  onEditStart(e) {
    let t = e.intParams;
    let r = e.variableIds[0];
    let a = e.variableIds[1];
    let s = t[0];
    let o = t[1];
    let d = t[3];
    let c = t[4];
    let f = t.length > 5 && t[5] !== 0;
    this._picker.init(e.wiredContext.roomVariablesList, r, this.variableSource);
    this._comparisonOperatorGroup.selected = s;
    if (o === 0 || this._picker.selected == null || !this._picker.selected.hasValue) {
      a = WiredVariable.NO_VARIABLE_ID;
      d = 0;
      o = 0;
      this._selectByValue.selected = false;
    } else {
      if (o === 1) {
        a = WiredVariable.NO_VARIABLE_ID;
        this._selectByValue.selected = true;
      } else {
        d = 0;
        this._selectByValue.selected = true;
      }
    }
    this._section4.init(e.wiredContext.roomVariablesList, a, c, o - 1, d, this.variableSource, f);
    this.setValueSelectionVisibility(this._picker.selected != null && this._picker.selected.hasValue && o > 0);
    this.onVariableSelected(this._picker.selected);
  }
  onEditInitialized() {
    this._section4.onEditInitialized();
  }
  isInputSourceDisabled(e, t) {
    return t === WiredInputSourcePicker.MERGED_SOURCE && e === 0
      ? this._section2.disabled || !this._selectByValue.selected || this._section4.referenceVariableOnTarget
      : false;
  }
  onVariableSelected = __name((e) => {
    let t = e != null && e.hasValue;
    this._section2.disabled = !t;
    this.setValueSelectionVisibility(t && this._selectByValue.selected);
  }, "onVariableSelected");
  setValueSelectionVisibility(e) {
    this._section3.disabled = !e;
    this._section4.disabled = !e;
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
  }
  onSelectByValueChange = __name((e, t) => {
    this.setValueSelectionVisibility(t);
  }, "onSelectByValueChange");
  static variableSelectionFilter(e) {
    return true;
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._picker = e.createVariablePicker(WithVariable.variableSelectionFilter, this.onVariableSelected);
    this._section1 = e.createSection(this.l("variables.variable_selection"), this._picker);
    let a = e.createCheckboxGroup(
      [new CheckboxOptionParam(this.l("variables.value_settings.select_by_value"))],
      this.onSelectByValueChange,
    );
    this._selectByValue = a.get(0);
    this._section2 = e.createSection(this.l("choose_type"), this._selectByValue);
    this._comparisonOperatorGroup = e.createRadioGroup(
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
    this._section3 = e.createSection(this.l("comparison_selection"), this._comparisonOperatorGroup);
    this._section4 = e.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      this.l("variables.reference_value"),
      -2147483648,
      2147483647,
      true,
    );
    r.addElements(this._section1, this._section2, this._section3, this._section4);
  }
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(e, t) {
    this._section4.target = t;
  }
  getMergedType(e) {
    return this._section4.target;
  }
  getCustomSourcesForMergedType(e) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(e) {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};

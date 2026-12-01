var VariableAge = class VariableAge extends DefaultConditionType {
  static {
    __name(this, "VariableAge");
  }
  _section1 = null;
  _picker = null;
  _ageComparisonGroup = null;
  _compareValueGroup = null;
  _ageValueSection = null;
  _timeUnit = null;
  _variableTarget = 0;
  get code() {
    return ConditionCodes.VARIABLE_AGE;
  }
  readIntParamsFromForm() {
    let e = [];
    e.push(this._variableTarget);
    e.push(this._ageComparisonGroup.selected);
    e.push(this._compareValueGroup.selected);
    RoomEventsUtil.pushIntAsLong(e, this._ageValueSection.numberValue);
    e.push(this._timeUnit.selectedId, this._ageValueSection.option, this._ageValueSection.target);
    return e;
  }
  readVariableIdsFromForm() {
    return [this._picker.finalizeSelection, this._ageValueSection.finalizeSelection];
  }
  onEditStart(e) {
    let t = e.intParams;
    let r = e.variableIds[0];
    this._variableTarget = t[0];
    this._picker.init(e.wiredContext.roomVariablesList, r, this._variableTarget);
    let a = t[1];
    let s = t[2];
    let o = t[4];
    let d = t[5];
    this._ageComparisonGroup.selected = a;
    this._compareValueGroup.selected = s;
    this._timeUnit.selectedId = d;
    let c = t[6] ?? 0;
    let f = t[7] ?? 0;
    this._ageValueSection.init(
      e.wiredContext.roomVariablesList,
      c === ValueOrVariableSection.OPTION_LITERAL ? WiredVariable.NO_VARIABLE_ID : (e.variableIds[1] ?? null),
      f,
      c,
      o | 0,
    );
    this.updateAgeOptions(this._picker.selected);
  }
  onEditInitialized() {
    this._section1.getSourceTypeSelector().select(this._variableTarget);
    this._ageValueSection.onEditInitialized();
  }
  updateAgeOptions = __name((e) => {
    this._compareValueGroup.setOptionDisabled(0, false);
    this._compareValueGroup.setOptionDisabled(1, false);
    e != null;
  }, "updateAgeOptions");
  static variableSelectionFilter(e) {
    return e.canReadCreationTime || e.canReadLastUpdateTime;
  }
  get widthModifier() {
    return 1.4;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    let a = new SourceTypeSelectorParam(this.mergedSourceOptions(0), this.createSourceTypeListener(0));
    this._picker = e.createVariablePicker(VariableAge.variableSelectionFilter, this.updateAgeOptions);
    let s = new SectionParam(a);
    this._section1 = e.createSection(this.l("variables.variable_selection"), this._picker, s);
    this._compareValueGroup = e.createRadioGroup(
      [
        new RadioButtonParam(0, this.l("variables.compare_value.0")),
        new RadioButtonParam(1, this.l("variables.compare_value.1")),
      ],
      null,
      2,
    );
    let o = e.createSection(this.l("variables.compare_value"), this._compareValueGroup);
    this._ageComparisonGroup = e.createRadioGroup(
      [new RadioButtonParam(0, this.l("comparison.0")), new RadioButtonParam(2, this.l("comparison.2"))],
      null,
      2,
    );
    let d = e.createSection(this.l("comparison_selection"), this._ageComparisonGroup);
    this._ageValueSection = e.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      null,
      -2147483648,
      2147483647,
      false,
      0,
    );
    this._timeUnit = e.createDropdown(
      new DropdownParam(
        "",
        [
          new ExpandableDropdownOption(0, this.l("variables.duration.0")),
          new ExpandableDropdownOption(1, this.l("variables.duration.1")),
          new ExpandableDropdownOption(2, this.l("variables.duration.2")),
          new ExpandableDropdownOption(3, this.l("variables.duration.3")),
          new ExpandableDropdownOption(4, this.l("variables.duration.4")),
          new ExpandableDropdownOption(5, this.l("variables.duration.5")),
          new ExpandableDropdownOption(6, this.l("variables.duration.6")),
          new ExpandableDropdownOption(7, this.l("variables.duration.7")),
        ],
        null,
        "",
        90,
      ),
    );
    let c = e.createSimpleListView(false, [this._ageValueSection, this._timeUnit], true);
    let f = e.createSection(this.l("variables.time_selection"), c);
    r.addElements(this._section1, o, d, f);
  }
  hasCustomTypePicker(e) {
    return true;
  }
  mergedSelectionTitle(e) {
    return (e | 0) === 0
      ? "wiredfurni.params.sources.merged.title.variables"
      : "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [
      [0, 0],
      [1, 1],
    ];
  }
  setMergedType(e, t) {
    t |= 0;
    if ((e | 0) === 0) {
      this._variableTarget = t;
      this._picker.variableTarget = t;
    } else {
      this._ageValueSection.target = t;
    }
  }
  getMergedType(e) {
    return (e | 0) === 0 ? this._variableTarget : this._ageValueSection.target;
  }
  getCustomSourcesForMergedType(e) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};

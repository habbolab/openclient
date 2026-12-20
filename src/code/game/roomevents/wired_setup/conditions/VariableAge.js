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
  onEditStart(triggerable) {
    let intParams = triggerable.intParams;
    let r = triggerable.variableIds[0];
    this._variableTarget = intParams[0];
    this._picker.init(triggerable.wiredContext.roomVariablesList, r, this._variableTarget);
    let a = intParams[1];
    let s = intParams[2];
    let o = intParams[4];
    let d = intParams[5];
    this._ageComparisonGroup.selected = a;
    this._compareValueGroup.selected = s;
    this._timeUnit.selectedId = d;
    let c = intParams[6] ?? 0;
    let f = intParams[7] ?? 0;
    this._ageValueSection.init(
      triggerable.wiredContext.roomVariablesList,
      c === ValueOrVariableSection.OPTION_LITERAL ? WiredVariable.NO_VARIABLE_ID : (triggerable.variableIds[1] ?? null),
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
  static variableSelectionFilter(wiredVariable) {
    return wiredVariable.canReadCreationTime || wiredVariable.canReadLastUpdateTime;
  }
  get widthModifier() {
    return 1.4;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let sourceTypeSelectorParam = new SourceTypeSelectorParam(
      this.mergedSourceOptions(0),
      this.createSourceTypeListener(0),
    );
    this._picker = presetManager.createVariablePicker(VariableAge.variableSelectionFilter, this.updateAgeOptions);
    let sectionParam = new SectionParam(sourceTypeSelectorParam);
    this._section1 = presetManager.createSection(this.l("variables.variable_selection"), this._picker, sectionParam);
    this._compareValueGroup = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, this.l("variables.compare_value.0")),
        new RadioButtonParam(1, this.l("variables.compare_value.1")),
      ],
      null,
      2,
    );
    let section = presetManager.createSection(this.l("variables.compare_value"), this._compareValueGroup);
    this._ageComparisonGroup = presetManager.createRadioGroup(
      [new RadioButtonParam(0, this.l("comparison.0")), new RadioButtonParam(2, this.l("comparison.2"))],
      null,
      2,
    );
    let section2 = presetManager.createSection(this.l("comparison_selection"), this._ageComparisonGroup);
    this._ageValueSection = presetManager.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      null,
      -2147483648,
      2147483647,
      false,
      0,
    );
    this._timeUnit = presetManager.createDropdown(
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
    let simpleListView = presetManager.createSimpleListView(false, [this._ageValueSection, this._timeUnit], true);
    let section3 = presetManager.createSection(this.l("variables.time_selection"), simpleListView);
    wiredUIBuilder.addElements(this._section1, section, section2, section3);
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
  setMergedType(e, variableTarget) {
    variableTarget |= 0;
    if ((e | 0) === 0) {
      this._variableTarget = variableTarget;
      this._picker.variableTarget = variableTarget;
    } else {
      this._ageValueSection.target = variableTarget;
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

var VariableFilter = class VariableFilter extends DefaultAddonType {
  static {
    __name(this, "VariableFilter");
  }
  _section1 = null;
  _sortSelector = null;
  _section2 = null;
  _sortByDropdown = null;
  _section3 = null;
  get variableType() {
    return -1;
  }
  get isFilter() {
    return true;
  }
  readIntParamsFromForm() {
    return [this._section3.numberValue, this._sortByDropdown.selectedId, this._section3.option, this._section3.target];
  }
  readVariableIdsFromForm() {
    return [this._sortSelector.finalizeSelection, this._section3.finalizeSelection];
  }
  onEditStart(triggerable) {
    let intParams = triggerable.intParams;
    let r = triggerable.variableIds[0] ?? "";
    let a = triggerable.variableIds[1] ?? WiredVariable.NO_VARIABLE_ID;
    let s = intParams[0] ?? 0;
    let o = intParams[1] ?? 0;
    let d = intParams[2] ?? 0;
    let c = intParams[3] ?? 0;
    this._sortSelector.init(triggerable.wiredContext.roomVariablesList, r, this.variableType);
    if (d === 0) {
      a = WiredVariable.NO_VARIABLE_ID;
    } else {
      s = 1;
    }
    this._section3.init(triggerable.wiredContext.roomVariablesList, a, c, d, s);
    this.initSortingDropdown(this._sortSelector.selected, o);
  }
  onEditInitialized() {
    this._section3.onEditInitialized();
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._sortSelector = presetManager.createVariablePicker(
      VariableFilter.variableSelectionFilter,
      this.initSortingDropdown,
    );
    this._section1 = presetManager.createSection(
      this.loc("wiredfurni.params.variables.variable_selection"),
      this._sortSelector,
    );
    this._sortByDropdown = presetManager.createDropdown(new DropdownParam(this.l("variables.sort_by.caption"), []));
    this._section2 = presetManager.createSection(this.l("variables.sort_by"), this._sortByDropdown);
    this._section3 = presetManager.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      this.l("setfilter"),
      1,
      1e3,
    );
    wiredUIBuilder.addElements(this._section1, this._section2, this._section3);
  }
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(e, t) {
    this._section3.target = t;
  }
  getMergedType(e) {
    return this._section3.target;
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
  initSortingDropdown = __name((e, t = -1) => {
    if (t === -1) {
      t = this._sortByDropdown.selectedId;
    }
    let r = [];
    let a = "variables.sort_by.";
    if (e == null || e.hasValue) {
      r.push(new ExpandableDropdownOption(0, this.l(a + "0")));
      r.push(new ExpandableDropdownOption(1, this.l(a + "1")));
    }
    if (e == null || e.canReadCreationTime) {
      r.push(new ExpandableDropdownOption(2, this.l(a + "2")));
      r.push(new ExpandableDropdownOption(3, this.l(a + "3")));
    }
    if (e == null || e.canReadLastUpdateTime) {
      r.push(new ExpandableDropdownOption(4, this.l(a + "4")));
      r.push(new ExpandableDropdownOption(5, this.l(a + "5")));
    }
    this._sortByDropdown.reinit(r, t);
  }, "initSortingDropdown");
  static variableSelectionFilter(wiredVariable) {
    return wiredVariable.hasValue || wiredVariable.canReadCreationTime || wiredVariable.canReadLastUpdateTime;
  }
};

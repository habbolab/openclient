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
    let sortVariableId = triggerable.variableIds[0] ?? "";
    let filterVariableId = triggerable.variableIds[1] ?? WiredVariable.NO_VARIABLE_ID;
    let numberValue = intParams[0] ?? 0;
    let sortOptionId = intParams[1] ?? 0;
    let option = intParams[2] ?? 0;
    let target = intParams[3] ?? 0;
    this._sortSelector.init(triggerable.wiredContext.roomVariablesList, sortVariableId, this.variableType);
    if (option === 0) {
      filterVariableId = WiredVariable.NO_VARIABLE_ID;
    } else {
      numberValue = 1;
    }
    this._section3.init(triggerable.wiredContext.roomVariablesList, filterVariableId, target, option, numberValue);
    this.initSortingDropdown(this._sortSelector.selected, sortOptionId);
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
  mergedSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(selectionIndex, mergedType) {
    this._section3.target = mergedType;
  }
  getMergedType(selectionIndex) {
    return this._section3.target;
  }
  getCustomSourcesForMergedType(selectionIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(selectionIndex) {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  initSortingDropdown = __name((selectedVariable, selectedSortId = -1) => {
    if (selectedSortId === -1) {
      selectedSortId = this._sortByDropdown.selectedId;
    }
    let options = [];
    let keyPrefix = "variables.sort_by.";
    if (selectedVariable == null || selectedVariable.hasValue) {
      options.push(new ExpandableDropdownOption(0, this.l(keyPrefix + "0")));
      options.push(new ExpandableDropdownOption(1, this.l(keyPrefix + "1")));
    }
    if (selectedVariable == null || selectedVariable.canReadCreationTime) {
      options.push(new ExpandableDropdownOption(2, this.l(keyPrefix + "2")));
      options.push(new ExpandableDropdownOption(3, this.l(keyPrefix + "3")));
    }
    if (selectedVariable == null || selectedVariable.canReadLastUpdateTime) {
      options.push(new ExpandableDropdownOption(4, this.l(keyPrefix + "4")));
      options.push(new ExpandableDropdownOption(5, this.l(keyPrefix + "5")));
    }
    this._sortByDropdown.reinit(options, selectedSortId);
  }, "initSortingDropdown");
  static variableSelectionFilter(wiredVariable) {
    return wiredVariable.hasValue || wiredVariable.canReadCreationTime || wiredVariable.canReadLastUpdateTime;
  }
};

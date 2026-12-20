var VariableLeaderboardConfig = class VariableLeaderboardConfig {
  static {
    __name(this, "VariableLeaderboardConfig");
  }
  static OPERAND_LITERAL = 0;
  static OPERAND_VARIABLE = 1;
  static NULL_VARIABLE_ID = "0";
  _title;
  _description;
  _columns;
  _sortMode;
  _pageSizeOption;
  _filterEnabled;
  _filterVariableId;
  _comparisonEnabled;
  _operandKind;
  _globalOperandVariableId;
  _literal;
  _displayOverrides;
  _location;
  constructor(
    title,
    description,
    columns,
    sortMode,
    filterEnabled,
    filterVariableId,
    comparisonEnabled,
    operandKind,
    globalOperandVariableId,
    literal,
    displayOverrides,
    location,
    pageSizeOption = 0,
  ) {
    if (
      title == null ||
      description == null ||
      columns == null ||
      filterVariableId == null ||
      globalOperandVariableId == null ||
      literal == null ||
      displayOverrides == null ||
      location == null
    )
      throw new ArgumentError("Variable leaderboard configuration fields must not be null.");
    this._title = title;
    this._description = description;
    this._columns = columns.slice();
    this._sortMode = sortMode | 0;
    this._pageSizeOption = pageSizeOption | 0;
    this._filterEnabled = !!filterEnabled;
    this._filterVariableId = filterVariableId;
    this._comparisonEnabled = !!comparisonEnabled;
    this._operandKind = operandKind | 0;
    this._globalOperandVariableId = globalOperandVariableId;
    this._literal = literal;
    this._displayOverrides = VariableLeaderboardConfig.copyDisplayOverrides(displayOverrides);
    this._location = location;
  }
  get title() {
    return this._title;
  }
  get description() {
    return this._description;
  }
  get columns() {
    return this._columns.slice();
  }
  get sortMode() {
    return this._sortMode;
  }
  get filterEnabled() {
    return this._filterEnabled;
  }
  get pageSizeOption() {
    return this._pageSizeOption;
  }
  get entriesPerPage() {
    return VariableLeaderboardDescriptorData.PAGE_SIZE_OPTIONS[this._pageSizeOption];
  }
  setPageSizeOption(pageSizeOption) {
    this._pageSizeOption = pageSizeOption | 0;
  }
  get filterVariableId() {
    return this._filterVariableId;
  }
  get comparisonEnabled() {
    return this._comparisonEnabled;
  }
  get operandKind() {
    return this._operandKind;
  }
  get globalOperandVariableId() {
    return this._globalOperandVariableId;
  }
  get literal() {
    return this._literal;
  }
  get displayOverrideIds() {
    return Object.keys(this._displayOverrides).sort(VariableLeaderboardConfig.compareSerializedIds);
  }
  get location() {
    return this._location;
  }
  displayOverrideFor(variableId) {
    return variableId == null || !Object.prototype.hasOwnProperty.call(this._displayOverrides, variableId)
      ? null
      : this._displayOverrides[variableId];
  }
  setInformation(title, description) {
    this._title = title;
    this._description = description;
  }
  setColumns(columns) {
    this._columns = columns.slice();
  }
  setSortMode(sortMode) {
    this._sortMode = sortMode | 0;
  }
  setFilter(filterEnabled, filterVariableId, comparisonEnabled, operandKind, globalOperandVariableId, literal) {
    this._filterEnabled = !!filterEnabled;
    this._filterVariableId = filterVariableId;
    this._comparisonEnabled = !!comparisonEnabled;
    this._operandKind = operandKind | 0;
    this._globalOperandVariableId = globalOperandVariableId;
    this._literal = literal;
  }
  setDisplayOverrides(displayOverrides) {
    this._displayOverrides = VariableLeaderboardConfig.copyDisplayOverrides(displayOverrides);
  }
  setLocation(location) {
    this._location = location;
  }
  static copyDisplayOverrides(displayOverrides) {
    let copy = Object.create(null);
    for (let variableId of Object.keys(displayOverrides)) {
      let name = displayOverrides[variableId];
      if (typeof name != "string") throw new ArgumentError("Variable leaderboard display override must be a String.");
      if (name.length > 0) {
        copy[variableId] = name;
      }
    }
    return copy;
  }
  static compareSerializedIds(left, right) {
    return left < right ? -1 : left > right ? 1 : 0;
  }
};

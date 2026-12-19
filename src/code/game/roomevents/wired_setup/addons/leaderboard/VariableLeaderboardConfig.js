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
  constructor(e, t, r, a, s, o, d, c, f, l, b, _, u = 0) {
    if (e == null || t == null || r == null || o == null || f == null || l == null || b == null || _ == null)
      throw new ArgumentError("Variable leaderboard configuration fields must not be null.");
    this._title = e;
    this._description = t;
    this._columns = r.slice();
    this._sortMode = a | 0;
    this._pageSizeOption = u | 0;
    this._filterEnabled = !!s;
    this._filterVariableId = o;
    this._comparisonEnabled = !!d;
    this._operandKind = c | 0;
    this._globalOperandVariableId = f;
    this._literal = l;
    this._displayOverrides = VariableLeaderboardConfig.copyDisplayOverrides(b);
    this._location = _;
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
  setPageSizeOption(e) {
    this._pageSizeOption = e | 0;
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
  displayOverrideFor(e) {
    return e == null || !Object.prototype.hasOwnProperty.call(this._displayOverrides, e)
      ? null
      : this._displayOverrides[e];
  }
  setInformation(e, t) {
    this._title = e;
    this._description = t;
  }
  setColumns(e) {
    this._columns = e.slice();
  }
  setSortMode(e) {
    this._sortMode = e | 0;
  }
  setFilter(e, t, r, a, s, o) {
    this._filterEnabled = !!e;
    this._filterVariableId = t;
    this._comparisonEnabled = !!r;
    this._operandKind = a | 0;
    this._globalOperandVariableId = s;
    this._literal = o;
  }
  setDisplayOverrides(e) {
    this._displayOverrides = VariableLeaderboardConfig.copyDisplayOverrides(e);
  }
  setLocation(e) {
    this._location = e;
  }
  static copyDisplayOverrides(e) {
    let t = Object.create(null);
    for (let r of Object.keys(e)) {
      let a = e[r];
      if (typeof a != "string") throw new ArgumentError("Variable leaderboard display override must be a String.");
      if (a.length > 0) {
        t[r] = a;
      }
    }
    return t;
  }
  static compareSerializedIds(e, t) {
    return e < t ? -1 : e > t ? 1 : 0;
  }
};

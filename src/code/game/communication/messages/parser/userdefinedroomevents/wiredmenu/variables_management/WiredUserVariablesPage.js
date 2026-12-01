var WiredUserVariablesPage = class {
  static {
    __name(this, "WiredUserVariablesPage");
  }
  _amount;
  _currentPage;
  _elements;
  _sortTypFilter;
  _totalEntries;
  _userTypeFilter;
  _variableId;
  constructor(e) {
    this._variableId = e.readString();
    this._totalEntries = e.readInteger();
    this._currentPage = e.readInteger();
    this._amount = e.readInteger();
    this._elements = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._elements.push(new WiredUserVariablesElement(e));
    this._userTypeFilter = e.readInteger();
    this._sortTypFilter = e.readInteger();
  }
  get variableId() {
    return this._variableId;
  }
  get totalEntries() {
    return this._totalEntries;
  }
  get currentPage() {
    return this._currentPage;
  }
  get amount() {
    return this._amount;
  }
  get elements() {
    return this._elements;
  }
  get userTypeFilter() {
    return this._userTypeFilter;
  }
  get sortTypFilter() {
    return this._sortTypFilter;
  }
};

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
  constructor(wrapper) {
    this._variableId = wrapper.readString();
    this._totalEntries = wrapper.readInteger();
    this._currentPage = wrapper.readInteger();
    this._amount = wrapper.readInteger();
    this._elements = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._elements.push(new WiredUserVariablesElement(wrapper));
    this._userTypeFilter = wrapper.readInteger();
    this._sortTypFilter = wrapper.readInteger();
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

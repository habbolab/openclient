var WiredGetVariableOwnersPageComposer = class {
  static {
    __name(this, "WiredGetVariableOwnersPageComposer");
  }
  _data = [];
  constructor(variableId, currentPage, pageSize, sortTypeFilter, userTypeFilter) {
    this._data.push(variableId);
    this._data.push(currentPage);
    this._data.push(pageSize);
    this._data.push(sortTypeFilter);
    this._data.push(userTypeFilter);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};

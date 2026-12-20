var WiredDeleteAllVariableHoldersMessageComposer = class {
  static {
    __name(this, "WiredDeleteAllVariableHoldersMessageComposer");
  }
  _data = [];
  constructor(variableId) {
    this._data.push(variableId);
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

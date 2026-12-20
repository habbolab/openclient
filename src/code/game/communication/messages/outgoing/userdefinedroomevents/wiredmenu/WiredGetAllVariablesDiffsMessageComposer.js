var WiredGetAllVariablesDiffsMessageComposer = class {
  static {
    __name(this, "WiredGetAllVariablesDiffsMessageComposer");
  }
  _data = [];
  constructor(variableIdToHash) {
    if (!variableIdToHash) {
      this._data.push(0);
      return;
    }
    this._data.push(variableIdToHash.size);
    for (let [variableId, hash] of variableIdToHash) {
      this._data.push(variableId);
      this._data.push(hash);
    }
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

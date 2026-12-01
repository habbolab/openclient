var WiredAllVariablesDiffsMessageParser = class {
  static {
    __name(this, "WiredAllVariablesDiffsMessageParser");
  }
  _addedOrUpdated = null;
  _allVariablesHash = 0;
  _isLastChunk = false;
  _removedVariables = null;
  flush() {
    this._allVariablesHash = 0;
    this._isLastChunk = false;
    this._removedVariables = null;
    this._addedOrUpdated = null;
    return true;
  }
  parse(e) {
    this._allVariablesHash = e.readInteger();
    this._isLastChunk = e.readBoolean();
    let t = e.readInteger();
    this._removedVariables = [];
    for (let a = 0; a < t; a++) this._removedVariables.push(e.readString());
    let r = e.readInteger();
    this._addedOrUpdated = new Map();
    for (let a = 0; a < r; a++) {
      let s = e.readInteger();
      let o = new WiredVariable(e);
      this._addedOrUpdated.set(o, s);
    }
    return true;
  }
  get isLastChunk() {
    return this._isLastChunk;
  }
  get removedVariables() {
    return this._removedVariables;
  }
  get addedOrUpdated() {
    return this._addedOrUpdated;
  }
  get allVariablesHash() {
    return this._allVariablesHash;
  }
};

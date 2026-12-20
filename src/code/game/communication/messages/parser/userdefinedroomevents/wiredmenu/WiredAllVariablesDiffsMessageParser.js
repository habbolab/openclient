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
  parse(wrapper) {
    this._allVariablesHash = wrapper.readInteger();
    this._isLastChunk = wrapper.readBoolean();
    let count = wrapper.readInteger();
    this._removedVariables = [];
    for (let i = 0; i < count; i++) this._removedVariables.push(wrapper.readString());
    let addedCount = wrapper.readInteger();
    this._addedOrUpdated = new Map();
    for (let i = 0; i < addedCount; i++) {
      let value = wrapper.readInteger();
      let wiredVariable = new WiredVariable(wrapper);
      this._addedOrUpdated.set(wiredVariable, value);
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

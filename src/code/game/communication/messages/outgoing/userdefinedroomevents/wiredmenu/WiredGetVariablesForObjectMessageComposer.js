var WiredGetVariablesForObjectMessageComposer = class {
  static {
    __name(this, "WiredGetVariablesForObjectMessageComposer");
  }
  _data = [];
  constructor(variableTarget, objectId) {
    this._data.push(variableTarget);
    this._data.push(objectId);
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

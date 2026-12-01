var WiredGetVariablesForObjectMessageComposer = class {
  static {
    __name(this, "WiredGetVariablesForObjectMessageComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data.push(e);
    this._data.push(t);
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

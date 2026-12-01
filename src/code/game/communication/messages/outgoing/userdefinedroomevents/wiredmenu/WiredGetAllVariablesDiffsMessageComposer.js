var WiredGetAllVariablesDiffsMessageComposer = class {
  static {
    __name(this, "WiredGetAllVariablesDiffsMessageComposer");
  }
  _data = [];
  constructor(e) {
    if (!e) {
      this._data.push(0);
      return;
    }
    this._data.push(e.size);
    for (let [t, r] of e) {
      this._data.push(t);
      this._data.push(r);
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

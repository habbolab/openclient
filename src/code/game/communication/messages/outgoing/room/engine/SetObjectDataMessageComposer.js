var SetObjectDataMessageComposer = class {
  static {
    __name(this, "SetObjectDataMessageComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data.push(e);
    this._data.push(t.length * 2);
    for (let r of t.getKeys()) {
      this._data.push(r);
      this._data.push(t.getValue(r));
    }
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};

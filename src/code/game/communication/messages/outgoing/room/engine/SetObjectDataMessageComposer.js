var SetObjectDataMessageComposer = class {
  static {
    __name(this, "SetObjectDataMessageComposer");
  }
  _data = [];
  constructor(e, map) {
    this._data.push(e);
    this._data.push(map.length * 2);
    for (let r of map.getKeys()) {
      this._data.push(r);
      this._data.push(map.getValue(r));
    }
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};

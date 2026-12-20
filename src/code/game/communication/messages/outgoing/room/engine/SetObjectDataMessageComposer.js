var SetObjectDataMessageComposer = class {
  static {
    __name(this, "SetObjectDataMessageComposer");
  }
  _data = [];
  constructor(objectId, map) {
    this._data.push(objectId);
    this._data.push(map.length * 2);
    for (let key of map.getKeys()) {
      this._data.push(key);
      this._data.push(map.getValue(key));
    }
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};

var SetChestOptionsMessageComposer = class {
  static {
    __name(this, "SetChestOptionsMessageComposer");
  }
  _data = [];
  constructor(chestId, locked, autoLock, capacity) {
    this._data.push(chestId);
    this._data.push(locked);
    this._data.push(autoLock);
    this._data.push(capacity);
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

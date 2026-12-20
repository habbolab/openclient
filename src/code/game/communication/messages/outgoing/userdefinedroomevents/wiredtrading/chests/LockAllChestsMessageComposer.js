var LockAllChestsMessageComposer = class {
  static {
    __name(this, "LockAllChestsMessageComposer");
  }
  _data = [];
  constructor(locked, t) {
    this._data.push(locked);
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

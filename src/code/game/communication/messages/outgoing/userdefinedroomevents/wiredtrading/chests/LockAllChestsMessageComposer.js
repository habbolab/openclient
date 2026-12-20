var LockAllChestsMessageComposer = class {
  static {
    __name(this, "LockAllChestsMessageComposer");
  }
  _data = [];
  constructor(locked, lockAll) {
    this._data.push(locked);
    this._data.push(lockAll);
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

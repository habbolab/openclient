var WiredTradeCancelMessageComposer = class {
  static {
    __name(this, "WiredTradeCancelMessageComposer");
  }
  _data = [];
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

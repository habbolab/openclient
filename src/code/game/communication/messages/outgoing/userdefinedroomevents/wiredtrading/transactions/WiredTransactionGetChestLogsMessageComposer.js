var WiredTransactionGetChestLogsMessageComposer = class {
  static {
    __name(this, "WiredTransactionGetChestLogsMessageComposer");
  }
  _data = [];
  constructor(e, t, r) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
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

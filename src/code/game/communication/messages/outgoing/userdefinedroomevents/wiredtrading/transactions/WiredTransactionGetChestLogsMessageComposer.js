var WiredTransactionGetChestLogsMessageComposer = class {
  static {
    __name(this, "WiredTransactionGetChestLogsMessageComposer");
  }
  _data = [];
  constructor(chestId, pageSize, pageIndex) {
    this._data.push(chestId);
    this._data.push(pageSize);
    this._data.push(pageIndex);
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

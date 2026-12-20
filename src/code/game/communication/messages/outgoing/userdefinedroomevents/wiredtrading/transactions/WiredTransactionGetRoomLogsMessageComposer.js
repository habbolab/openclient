var WiredTransactionGetRoomLogsMessageComposer = class {
  static {
    __name(this, "WiredTransactionGetRoomLogsMessageComposer");
  }
  _data = [];
  constructor(pageSize, pageIndex) {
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

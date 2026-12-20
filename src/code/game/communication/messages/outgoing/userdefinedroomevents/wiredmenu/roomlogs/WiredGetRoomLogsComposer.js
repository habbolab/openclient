var WiredGetRoomLogsComposer = class {
  static {
    __name(this, "WiredGetRoomLogsComposer");
  }
  _data = [];
  constructor(currentPage, pageSize, logLevelFilter, logSourceFilter, query) {
    this._data.push(currentPage);
    this._data.push(pageSize);
    this._data.push(logLevelFilter);
    this._data.push(logSourceFilter);
    this._data.push(query);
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

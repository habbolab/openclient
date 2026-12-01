var WiredTransactionLogList = class {
  static {
    __name(this, "WiredTransactionLogList");
  }
  static LOG_LIST_TYPE_CHEST = 0;
  static LOG_LIST_TYPE_ROOM = 1;
  _amount;
  _currentPage;
  _disposed = false;
  _logListId;
  _logListType;
  _logs;
  _totalLogs;
  constructor(e) {
    this._logListType = e.readInteger();
    this._logListId = e.readLong();
    this._totalLogs = e.readInteger();
    this._currentPage = e.readInteger();
    this._amount = e.readInteger();
    this._logs = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._logs.push(new WiredTransactionInfo(e));
  }
  get logListType() {
    return this._logListType;
  }
  get logListId() {
    return this._logListId;
  }
  get totalLogs() {
    return this._totalLogs;
  }
  get currentPage() {
    return this._currentPage;
  }
  get amount() {
    return this._amount;
  }
  get logs() {
    return this._logs;
  }
  dispose() {
    if (!this._disposed) {
      this._logListType = 0;
      this._logListId = 0;
      this._totalLogs = 0;
      this._currentPage = 0;
      this._amount = 0;
      this._logs = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};

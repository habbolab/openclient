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
  constructor(wrapper) {
    this._logListType = wrapper.readInteger();
    this._logListId = wrapper.readLong();
    this._totalLogs = wrapper.readInteger();
    this._currentPage = wrapper.readInteger();
    this._amount = wrapper.readInteger();
    this._logs = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._logs.push(new WiredTransactionInfo(wrapper));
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

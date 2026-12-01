var WiredTransactionLogListMessageParser = class {
  static {
    __name(this, "WiredTransactionLogListMessageParser");
  }
  _logs = null;
  flush() {
    this._logs = null;
    return true;
  }
  parse(e) {
    this._logs = new WiredTransactionLogList(e);
    return true;
  }
  get logs() {
    return this._logs;
  }
};

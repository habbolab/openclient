var WiredTransactionLogListMessageParser = class {
  static {
    __name(this, "WiredTransactionLogListMessageParser");
  }
  _logs = null;
  flush() {
    this._logs = null;
    return true;
  }
  parse(wrapper) {
    this._logs = new WiredTransactionLogList(wrapper);
    return true;
  }
  get logs() {
    return this._logs;
  }
};

var TradingCloseParser = class {
  static {
    __name(this, "TradingCloseParser");
  }
  static REASON_COMMIT_ERROR = 1;
  _reason = 0;
  _userId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._userId = e.readInteger();
    this._reason = e.readInteger();
    return true;
  }
  get userID() {
    return this._userId;
  }
  get reason() {
    return this._reason;
  }
};

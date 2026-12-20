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
  parse(wrapper) {
    this._userId = wrapper.readInteger();
    this._reason = wrapper.readInteger();
    return true;
  }
  get userID() {
    return this._userId;
  }
  get reason() {
    return this._reason;
  }
};

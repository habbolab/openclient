var TradingAcceptParser = class {
  static {
    __name(this, "TradingAcceptParser");
  }
  _userAccepts = false;
  _userID = -1;
  flush() {
    this._userID = -1;
    this._userAccepts = false;
    return true;
  }
  parse(e) {
    this._userID = e.readInteger();
    this._userAccepts = e.readInteger() > 0;
    return true;
  }
  get userID() {
    return this._userID;
  }
  get userAccepts() {
    return this._userAccepts;
  }
};

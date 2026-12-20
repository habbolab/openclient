var TradeOpenFailedParser = class {
  static {
    __name(this, "TradeOpenFailedParser");
  }
  static REASON_OTHER_USER_ALREADY_TRADING = 8;
  static REASON_YOU_ARE_ALREADY_TRADING = 7;
  _otherUserName = "";
  _reason = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._reason = wrapper.readInteger();
    this._otherUserName = wrapper.readString();
    return true;
  }
  get reason() {
    return this._reason;
  }
  get otherUserName() {
    return this._otherUserName;
  }
};

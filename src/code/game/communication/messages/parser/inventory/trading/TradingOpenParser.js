var TradingOpenParser = class {
  static {
    __name(this, "TradingOpenParser");
  }
  _otherUserCanTrade = false;
  _otherUserID = -1;
  _userCanTrade = false;
  _userID = -1;
  flush() {
    this._userID = -1;
    this._userCanTrade = false;
    this._otherUserID = -1;
    this._otherUserCanTrade = false;
    return true;
  }
  parse(wrapper) {
    this._userID = wrapper.readInteger();
    this._userCanTrade = wrapper.readInteger() === 1;
    this._otherUserID = wrapper.readInteger();
    this._otherUserCanTrade = wrapper.readInteger() === 1;
    return true;
  }
  get userID() {
    return this._userID;
  }
  get userCanTrade() {
    return this._userCanTrade;
  }
  get otherUserID() {
    return this._otherUserID;
  }
  get otherUserCanTrade() {
    return this._otherUserCanTrade;
  }
};

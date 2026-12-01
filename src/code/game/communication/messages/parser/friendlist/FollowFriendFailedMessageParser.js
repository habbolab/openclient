var FollowFriendFailedMessageParser = class {
  static {
    __name(this, "FollowFriendFailedMessageParser");
  }
  _errorCode = 0;
  get errorCode() {
    return this._errorCode;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._errorCode = e.readInteger();
    return true;
  }
};

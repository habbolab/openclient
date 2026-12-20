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
  parse(wrapper) {
    this._errorCode = wrapper.readInteger();
    return true;
  }
};

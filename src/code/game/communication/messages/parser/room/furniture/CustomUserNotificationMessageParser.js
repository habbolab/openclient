var CustomUserNotificationMessageParser = class {
  static {
    __name(this, "CustomUserNotificationMessageParser");
  }
  _code = 0;
  get code() {
    return this._code;
  }
  flush() {
    return true;
  }
  parse(e) {
    return e ? ((this._code = e.readInteger()), true) : false;
  }
};

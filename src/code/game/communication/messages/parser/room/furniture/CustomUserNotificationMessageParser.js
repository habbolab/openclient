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
  parse(wrapper) {
    return wrapper ? ((this._code = wrapper.readInteger()), true) : false;
  }
};

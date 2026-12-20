var UserBannedMessageParser = class {
  static {
    __name(this, "UserBannedMessageParser");
  }
  _message = "";
  get message() {
    return this._message;
  }
  flush() {
    this._message = "";
    return true;
  }
  parse(wrapper) {
    this._message = wrapper.readString();
    return true;
  }
};

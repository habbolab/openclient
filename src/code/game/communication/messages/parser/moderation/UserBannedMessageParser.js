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
  parse(e) {
    this._message = e.readString();
    return true;
  }
};

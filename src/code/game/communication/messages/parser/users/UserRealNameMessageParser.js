var UserRealNameMessageParser = class {
  static {
    __name(this, "UserRealNameMessageParser");
  }
  _realNameUserId = 0;
  _realName = "";
  get realNameUserId() {
    return this._realNameUserId;
  }
  get realName() {
    return this._realName;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._realNameUserId = e.readInteger();
    this._realName = e.readString();
    return true;
  }
};

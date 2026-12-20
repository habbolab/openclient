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
  parse(wrapper) {
    this._realNameUserId = wrapper.readInteger();
    this._realName = wrapper.readString();
    return true;
  }
};

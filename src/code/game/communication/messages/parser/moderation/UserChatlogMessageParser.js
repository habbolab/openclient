var UserChatlogMessageParser = class {
  static {
    __name(this, "UserChatlogMessageParser");
  }
  _data = null;
  get data() {
    return this._data;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._data = new UserChatlogData(e);
    return true;
  }
};

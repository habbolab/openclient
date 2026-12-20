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
  parse(wrapper) {
    this._data = new UserChatlogData(wrapper);
    return true;
  }
};

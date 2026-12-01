var CfhChatlogMessageParser = class {
  static {
    __name(this, "CfhChatlogMessageParser");
  }
  _data = null;
  get data() {
    return this._data;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._data = new CfhChatlogData(e);
    return true;
  }
};

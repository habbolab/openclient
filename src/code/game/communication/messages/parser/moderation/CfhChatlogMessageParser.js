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
  parse(wrapper) {
    this._data = new CfhChatlogData(wrapper);
    return true;
  }
};

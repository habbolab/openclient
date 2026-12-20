var MessageTextMessageParser = class {
  static {
    __name(this, "MessageTextMessageParser");
  }
  _messageText = "";
  flush() {
    this._messageText = "";
    return true;
  }
  parse(wrapper) {
    this._messageText = wrapper.readString();
    return true;
  }
  get messageText() {
    return this._messageText;
  }
};

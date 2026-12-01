var MessageTextMessageParser = class {
  static {
    __name(this, "MessageTextMessageParser");
  }
  _messageText = "";
  flush() {
    this._messageText = "";
    return true;
  }
  parse(e) {
    this._messageText = e.readString();
    return true;
  }
  get messageText() {
    return this._messageText;
  }
};

var HabboBroadcastMessageParser = class {
  static {
    __name(this, "HabboBroadcastMessageParser");
  }
  _messageText = "";
  get messageText() {
    return this._messageText;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._messageText = e.readString();
    return true;
  }
};

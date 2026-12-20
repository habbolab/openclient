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
  parse(wrapper) {
    this._messageText = wrapper.readString();
    return true;
  }
};

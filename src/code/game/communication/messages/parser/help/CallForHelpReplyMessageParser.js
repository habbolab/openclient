var CallForHelpReplyMessageParser = class {
  static {
    __name(this, "CallForHelpReplyMessageParser");
  }
  _message = null;
  flush() {
    this._message = null;
    return true;
  }
  parse(wrapper) {
    this._message = wrapper.readString();
    return true;
  }
  get message() {
    return this._message;
  }
};

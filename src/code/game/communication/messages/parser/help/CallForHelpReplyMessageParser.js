var CallForHelpReplyMessageParser = class {
  static {
    __name(this, "CallForHelpReplyMessageParser");
  }
  _message = null;
  flush() {
    this._message = null;
    return true;
  }
  parse(e) {
    this._message = e.readString();
    return true;
  }
  get message() {
    return this._message;
  }
};

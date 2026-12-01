var DisconnectReasonParser = class {
  static {
    __name(this, "DisconnectReasonParser");
  }
  _reason = -1;
  flush() {
    return true;
  }
  parse(e) {
    if (e.bytesAvailable) {
      this._reason = e.readInteger();
    }
    return true;
  }
  get reason() {
    return this._reason;
  }
};

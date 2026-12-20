var DisconnectReasonParser = class {
  static {
    __name(this, "DisconnectReasonParser");
  }
  _reason = -1;
  flush() {
    return true;
  }
  parse(wrapper) {
    if (wrapper.bytesAvailable) {
      this._reason = wrapper.readInteger();
    }
    return true;
  }
  get reason() {
    return this._reason;
  }
};

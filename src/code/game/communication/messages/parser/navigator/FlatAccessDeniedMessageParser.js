var FlatAccessDeniedMessageParser = class {
  static {
    __name(this, "FlatAccessDeniedMessageParser");
  }
  _flatId = 0;
  _userName = null;
  get flatId() {
    return this._flatId;
  }
  get userName() {
    return this._userName;
  }
  parse(wrapper) {
    this._flatId = wrapper.readInteger();
    if (wrapper.bytesAvailable) {
      this._userName = wrapper.readString();
    }
    return true;
  }
  flush() {
    this._userName = null;
    return true;
  }
};

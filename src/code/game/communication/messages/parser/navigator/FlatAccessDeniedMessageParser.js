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
  parse(e) {
    this._flatId = e.readInteger();
    if (e.bytesAvailable) {
      this._userName = e.readString();
    }
    return true;
  }
  flush() {
    this._userName = null;
    return true;
  }
};

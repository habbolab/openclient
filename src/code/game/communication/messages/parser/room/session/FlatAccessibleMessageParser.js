var FlatAccessibleMessageParser = class {
  static {
    __name(this, "FlatAccessibleMessageParser");
  }
  _flatId = 0;
  _userName = null;
  get userName() {
    return this._userName;
  }
  get flatId() {
    return this._flatId;
  }
  flush() {
    this._userName = null;
    return true;
  }
  parse(e) {
    this._flatId = e.readInteger();
    this._userName = e.readString();
    return true;
  }
};

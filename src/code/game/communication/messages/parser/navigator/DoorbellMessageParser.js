var DoorbellMessageParser = class {
  static {
    __name(this, "DoorbellMessageParser");
  }
  _userName = null;
  parse(e) {
    this._userName = e.readString();
    return true;
  }
  flush() {
    this._userName = null;
    return true;
  }
  get userName() {
    return this._userName;
  }
};

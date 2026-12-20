var DoorbellMessageParser = class {
  static {
    __name(this, "DoorbellMessageParser");
  }
  _userName = null;
  parse(wrapper) {
    this._userName = wrapper.readString();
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

var OpenMessageParser = class {
  static {
    __name(this, "OpenMessageParser");
  }
  _stuffId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._stuffId = wrapper.readInteger();
    return true;
  }
  get stuffId() {
    return this._stuffId;
  }
};

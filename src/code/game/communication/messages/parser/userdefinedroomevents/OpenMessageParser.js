var OpenMessageParser = class {
  static {
    __name(this, "OpenMessageParser");
  }
  _stuffId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._stuffId = e.readInteger();
    return true;
  }
  get stuffId() {
    return this._stuffId;
  }
};

var FloodControlMessageParser = class {
  static {
    __name(this, "FloodControlMessageParser");
  }
  _seconds = 0;
  get seconds() {
    return this._seconds;
  }
  flush() {
    this._seconds = 0;
    return true;
  }
  parse(e) {
    return e ? ((this._seconds = e.readInteger()), true) : false;
  }
};

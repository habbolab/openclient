var NoobnessLevelMessageEventMessageParser = class {
  static {
    __name(this, "NoobnessLevelMessageEventMessageParser");
  }
  _noobnessLevel = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._noobnessLevel = e.readInteger();
    return true;
  }
  get noobnessLevel() {
    return this._noobnessLevel;
  }
};

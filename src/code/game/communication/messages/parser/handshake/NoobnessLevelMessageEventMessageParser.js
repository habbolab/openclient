var NoobnessLevelMessageEventMessageParser = class {
  static {
    __name(this, "NoobnessLevelMessageEventMessageParser");
  }
  _noobnessLevel = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._noobnessLevel = wrapper.readInteger();
    return true;
  }
  get noobnessLevel() {
    return this._noobnessLevel;
  }
};

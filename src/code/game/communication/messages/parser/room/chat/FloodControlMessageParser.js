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
  parse(wrapper) {
    return wrapper ? ((this._seconds = wrapper.readInteger()), true) : false;
  }
};

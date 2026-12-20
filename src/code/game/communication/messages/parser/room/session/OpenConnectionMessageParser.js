var OpenConnectionMessageParser = class {
  static {
    __name(this, "OpenConnectionMessageParser");
  }
  _flatId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._flatId = wrapper.readInteger();
    return true;
  }
  get flatId() {
    return this._flatId;
  }
};

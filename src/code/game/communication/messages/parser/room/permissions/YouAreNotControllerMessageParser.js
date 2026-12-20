var YouAreNotControllerMessageParser = class {
  static {
    __name(this, "YouAreNotControllerMessageParser");
  }
  _flatId = 0;
  get flatId() {
    return this._flatId;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._flatId = wrapper.readInteger();
    return true;
  }
};

var NoSuchFlatMessageParser = class {
  static {
    __name(this, "NoSuchFlatMessageParser");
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

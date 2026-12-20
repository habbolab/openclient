var FlatCreatedMessageParser = class {
  static {
    __name(this, "FlatCreatedMessageParser");
  }
  _flatId = 0;
  _flatName = "";
  flush() {
    return true;
  }
  parse(wrapper) {
    this._flatId = wrapper.readInteger();
    this._flatName = wrapper.readString();
    return true;
  }
  get flatId() {
    return this._flatId;
  }
  get flatName() {
    return this._flatName;
  }
};

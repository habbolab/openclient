var FlatControllerRemovedMessageParser = class {
  static {
    __name(this, "FlatControllerRemovedMessageParser");
  }
  _flatId = 0;
  _userId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._flatId = wrapper.readInteger();
    this._userId = wrapper.readInteger();
    return true;
  }
  get flatId() {
    return this._flatId;
  }
  get userId() {
    return this._userId;
  }
};

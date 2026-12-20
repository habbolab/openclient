var RoomInfoUpdatedMessageParser = class {
  static {
    __name(this, "RoomInfoUpdatedMessageParser");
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

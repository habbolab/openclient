var RoomForwardMessageParser = class {
  static {
    __name(this, "RoomForwardMessageParser");
  }
  _roomId = 0;
  get roomId() {
    return this._roomId;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    return true;
  }
};

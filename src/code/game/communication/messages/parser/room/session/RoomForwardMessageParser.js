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
  parse(e) {
    this._roomId = e.readInteger();
    return true;
  }
};

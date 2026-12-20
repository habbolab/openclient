var CanCreateRoomMessageParser = class {
  static {
    __name(this, "CanCreateRoomMessageParser");
  }
  static CREATION_ALLOWED = 0;
  static ROOM_LIMIT_REACHED = 1;
  _resultCode = 0;
  _roomLimit = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._resultCode = wrapper.readInteger();
    this._roomLimit = wrapper.readInteger();
    return true;
  }
  get resultCode() {
    return this._resultCode;
  }
  get roomLimit() {
    return this._roomLimit;
  }
};

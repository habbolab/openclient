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
  parse(e) {
    this._resultCode = e.readInteger();
    this._roomLimit = e.readInteger();
    return true;
  }
  get resultCode() {
    return this._resultCode;
  }
  get roomLimit() {
    return this._roomLimit;
  }
};

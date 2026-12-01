var UserUnbannedFromRoomParser = class {
  static {
    __name(this, "UserUnbannedFromRoomParser");
  }
  _roomId = 0;
  _userId = 0;
  flush() {
    this._roomId = 0;
    this._userId = 0;
    return true;
  }
  parse(e) {
    this._roomId = e.readInteger();
    this._userId = e.readInteger();
    return true;
  }
  get roomId() {
    return this._roomId;
  }
  get userId() {
    return this._userId;
  }
};

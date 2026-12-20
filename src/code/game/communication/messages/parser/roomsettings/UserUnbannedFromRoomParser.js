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
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    this._userId = wrapper.readInteger();
    return true;
  }
  get roomId() {
    return this._roomId;
  }
  get userId() {
    return this._userId;
  }
};

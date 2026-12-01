var ModeratorRoomInfoMessageParser = class {
  static {
    __name(this, "ModeratorRoomInfoMessageParser");
  }
  _data = null;
  get data() {
    return this._data;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._data = new RoomModerationData(e);
    return true;
  }
};

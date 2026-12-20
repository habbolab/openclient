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
  parse(wrapper) {
    this._data = new RoomModerationData(wrapper);
    return true;
  }
};

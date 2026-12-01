var RoomUseHabbiconMessageParser = class {
  static {
    __name(this, "RoomUseHabbiconMessageParser");
  }
  _roomIndex = 0;
  _habbiconId = 0;
  get roomIndex() {
    return this._roomIndex;
  }
  get habbiconId() {
    return this._habbiconId;
  }
  flush() {
    this._roomIndex = 0;
    this._habbiconId = 0;
    return true;
  }
  parse(e) {
    this._roomIndex = e.readInteger();
    this._habbiconId = e.readInteger();
    return true;
  }
};

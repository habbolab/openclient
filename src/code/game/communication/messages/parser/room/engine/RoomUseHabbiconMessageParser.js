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
  parse(wrapper) {
    this._roomIndex = wrapper.readInteger();
    this._habbiconId = wrapper.readInteger();
    return true;
  }
};

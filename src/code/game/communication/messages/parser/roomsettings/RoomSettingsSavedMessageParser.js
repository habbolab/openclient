var RoomSettingsSavedMessageParser = class {
  static {
    __name(this, "RoomSettingsSavedMessageParser");
  }
  _roomId = 0;
  parse(e) {
    this._roomId = e.readInteger();
    return true;
  }
  flush() {
    this._roomId = 0;
    return true;
  }
  get roomId() {
    return this._roomId;
  }
};

var RoomSettingsSavedMessageParser = class {
  static {
    __name(this, "RoomSettingsSavedMessageParser");
  }
  _roomId = 0;
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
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

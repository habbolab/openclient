var NavigatorSettingsMessageParser = class {
  static {
    __name(this, "NavigatorSettingsMessageParser");
  }
  _homeRoomId = 0;
  _roomIdToEnter = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._homeRoomId = wrapper.readInteger();
    this._roomIdToEnter = wrapper.readInteger();
    return true;
  }
  get homeRoomId() {
    return this._homeRoomId;
  }
  get roomIdToEnter() {
    return this._roomIdToEnter;
  }
};

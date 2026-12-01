var NavigatorSettingsMessageParser = class {
  static {
    __name(this, "NavigatorSettingsMessageParser");
  }
  _homeRoomId = 0;
  _roomIdToEnter = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._homeRoomId = e.readInteger();
    this._roomIdToEnter = e.readInteger();
    return true;
  }
  get homeRoomId() {
    return this._homeRoomId;
  }
  get roomIdToEnter() {
    return this._roomIdToEnter;
  }
};

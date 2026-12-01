var OfficialRoomsMessageParser = class {
  static {
    __name(this, "OfficialRoomsMessageParser");
  }
  _data = null;
  _adRoom = null;
  _promotedRooms = null;
  flush() {
    return true;
  }
  parse(e) {
    this._data = new OfficialRoomsData(e);
    if (e.readInteger() > 0) {
      this._adRoom = new OfficialRoomEntryData(e);
    }
    this._promotedRooms = new PromotedRoomsData(e);
    return true;
  }
  get data() {
    return this._data;
  }
  get adRoom() {
    return this._adRoom;
  }
  get promotedRooms() {
    return this._promotedRooms;
  }
};

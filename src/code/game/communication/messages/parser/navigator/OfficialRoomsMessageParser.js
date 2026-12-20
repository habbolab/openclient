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
  parse(wrapper) {
    this._data = new OfficialRoomsData(wrapper);
    if (wrapper.readInteger() > 0) {
      this._adRoom = new OfficialRoomEntryData(wrapper);
    }
    this._promotedRooms = new PromotedRoomsData(wrapper);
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

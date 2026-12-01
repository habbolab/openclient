var LegacyStuffData = class LegacyStuffData extends StuffDataBase {
  static {
    __name(this, "LegacyStuffData");
  }
  static FORMAT_KEY = StuffDataType.LEGACY_TYPE_KEY;
  _data = "";
  initializeFromIncomingMessage(e) {
    this._data = e.readString();
    super.initializeFromIncomingMessage(e);
  }
  initializeFromRoomObjectModel(e) {
    super.initializeFromRoomObjectModel(e);
    this._data = e.getString(RoomObjectVariableEnum.FURNITURE_DATA);
  }
  writeRoomObjectModel(e) {
    super.writeRoomObjectModel(e);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, LegacyStuffData.FORMAT_KEY);
    e.setString(RoomObjectVariableEnum.FURNITURE_DATA, this._data);
  }
  getLegacyString() {
    return this._data;
  }
  setString(e) {
    this._data = e;
  }
  compare(e) {
    return this._data === e.getLegacyString();
  }
};

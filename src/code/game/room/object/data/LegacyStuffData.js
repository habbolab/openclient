var LegacyStuffData = class LegacyStuffData extends StuffDataBase {
  static {
    __name(this, "LegacyStuffData");
  }
  static FORMAT_KEY = StuffDataType.LEGACY_TYPE_KEY;
  _data = "";
  initializeFromIncomingMessage(wrapper) {
    this._data = wrapper.readString();
    super.initializeFromIncomingMessage(wrapper);
  }
  initializeFromRoomObjectModel(roomObjectModel) {
    super.initializeFromRoomObjectModel(roomObjectModel);
    this._data = roomObjectModel.getString(RoomObjectVariableEnum.FURNITURE_DATA);
  }
  writeRoomObjectModel(roomObjectModelController) {
    super.writeRoomObjectModel(roomObjectModelController);
    roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, LegacyStuffData.FORMAT_KEY);
    roomObjectModelController.setString(RoomObjectVariableEnum.FURNITURE_DATA, this._data);
  }
  getLegacyString() {
    return this._data;
  }
  setString(data) {
    this._data = data;
  }
  compare(stuffData) {
    return this._data === stuffData.getLegacyString();
  }
};

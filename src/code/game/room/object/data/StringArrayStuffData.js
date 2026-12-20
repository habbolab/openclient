var StringArrayStuffData = class StringArrayStuffData extends StuffDataBase {
  static {
    __name(this, "StringArrayStuffData");
  }
  static FORMAT_KEY = StuffDataType.STRING_ARRAY_TYPE_KEY;
  static STATE_DEFAULT_INDEX = 0;
  _data = [];
  initializeFromIncomingMessage(wrapper) {
    this._data = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._data.push(wrapper.readString());
    super.initializeFromIncomingMessage(wrapper);
  }
  initializeFromRoomObjectModel(roomObjectModel) {
    super.initializeFromRoomObjectModel(roomObjectModel);
    this._data = roomObjectModel.getStringArray(RoomObjectVariableEnum.FURNITURE_DATA) ?? [];
  }
  writeRoomObjectModel(roomObjectModelController) {
    super.writeRoomObjectModel(roomObjectModelController);
    roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, StringArrayStuffData.FORMAT_KEY);
    roomObjectModelController.setStringArray(RoomObjectVariableEnum.FURNITURE_DATA, this._data);
  }
  getLegacyString() {
    return this._data[StringArrayStuffData.STATE_DEFAULT_INDEX] ?? "";
  }
  getValue(index) {
    return this._data[index] ?? "";
  }
  setArray(data) {
    this._data = data;
  }
  compare(stuffData) {
    let stringArrayStuffData = stuffData;
    if (!(stringArrayStuffData instanceof StringArrayStuffData)) return false;
    for (let i = 0; i < this._data.length; i++)
      if (i !== StringArrayStuffData.STATE_DEFAULT_INDEX && this._data[i] !== stringArrayStuffData.getValue(i))
        return false;
    return true;
  }
};

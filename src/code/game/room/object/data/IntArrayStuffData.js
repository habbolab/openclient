var IntArrayStuffData = class IntArrayStuffData extends StuffDataBase {
  static {
    __name(this, "IntArrayStuffData");
  }
  static FORMAT_KEY = StuffDataType.INT_ARRAY_TYPE_KEY;
  static STATE_DEFAULT_INDEX = 0;
  _data = [];
  initializeFromIncomingMessage(wrapper) {
    this._data = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._data.push(wrapper.readInteger());
    super.initializeFromIncomingMessage(wrapper);
  }
  initializeFromRoomObjectModel(roomObjectModel) {
    super.initializeFromRoomObjectModel(roomObjectModel);
    this._data = roomObjectModel.getNumberArray(RoomObjectVariableEnum.FURNITURE_DATA) ?? [];
  }
  writeRoomObjectModel(roomObjectModelController) {
    super.writeRoomObjectModel(roomObjectModelController);
    roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, IntArrayStuffData.FORMAT_KEY);
    roomObjectModelController.setNumberArray(RoomObjectVariableEnum.FURNITURE_DATA, this._data);
  }
  getLegacyString() {
    let value = this._data[IntArrayStuffData.STATE_DEFAULT_INDEX];
    return value != null ? String(value) : "";
  }
  getValue(index) {
    return this._data[index] ?? -1;
  }
  setArray(data) {
    this._data = data;
  }
  compare(stuffData) {
    let intArrayStuffData = stuffData;
    if (!(intArrayStuffData instanceof IntArrayStuffData)) return false;
    for (let i = 0; i < this._data.length; i++)
      if (i !== IntArrayStuffData.STATE_DEFAULT_INDEX && this._data[i] !== intArrayStuffData.getValue(i)) return false;
    return true;
  }
};

var StringArrayStuffData = class StringArrayStuffData extends StuffDataBase {
  static {
    __name(this, "StringArrayStuffData");
  }
  static FORMAT_KEY = StuffDataType.STRING_ARRAY_TYPE_KEY;
  static STATE_DEFAULT_INDEX = 0;
  _data = [];
  initializeFromIncomingMessage(e) {
    this._data = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._data.push(e.readString());
    super.initializeFromIncomingMessage(e);
  }
  initializeFromRoomObjectModel(e) {
    super.initializeFromRoomObjectModel(e);
    this._data = e.getStringArray(RoomObjectVariableEnum.FURNITURE_DATA) ?? [];
  }
  writeRoomObjectModel(e) {
    super.writeRoomObjectModel(e);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, StringArrayStuffData.FORMAT_KEY);
    e.setStringArray(RoomObjectVariableEnum.FURNITURE_DATA, this._data);
  }
  getLegacyString() {
    return this._data[StringArrayStuffData.STATE_DEFAULT_INDEX] ?? "";
  }
  getValue(e) {
    return this._data[e] ?? "";
  }
  setArray(e) {
    this._data = e;
  }
  compare(e) {
    let t = e;
    if (!(t instanceof StringArrayStuffData)) return false;
    for (let r = 0; r < this._data.length; r++)
      if (r !== StringArrayStuffData.STATE_DEFAULT_INDEX && this._data[r] !== t.getValue(r)) return false;
    return true;
  }
};

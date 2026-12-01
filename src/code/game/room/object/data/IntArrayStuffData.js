var IntArrayStuffData = class IntArrayStuffData extends StuffDataBase {
  static {
    __name(this, "IntArrayStuffData");
  }
  static FORMAT_KEY = StuffDataType.INT_ARRAY_TYPE_KEY;
  static STATE_DEFAULT_INDEX = 0;
  _data = [];
  initializeFromIncomingMessage(e) {
    this._data = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._data.push(e.readInteger());
    super.initializeFromIncomingMessage(e);
  }
  initializeFromRoomObjectModel(e) {
    super.initializeFromRoomObjectModel(e);
    this._data = e.getNumberArray(RoomObjectVariableEnum.FURNITURE_DATA) ?? [];
  }
  writeRoomObjectModel(e) {
    super.writeRoomObjectModel(e);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT, IntArrayStuffData.FORMAT_KEY);
    e.setNumberArray(RoomObjectVariableEnum.FURNITURE_DATA, this._data);
  }
  getLegacyString() {
    let e = this._data[IntArrayStuffData.STATE_DEFAULT_INDEX];
    return e != null ? String(e) : "";
  }
  getValue(e) {
    return this._data[e] ?? -1;
  }
  setArray(e) {
    this._data = e;
  }
  compare(e) {
    let t = e;
    if (!(t instanceof IntArrayStuffData)) return false;
    for (let r = 0; r < this._data.length; r++)
      if (r !== IntArrayStuffData.STATE_DEFAULT_INDEX && this._data[r] !== t.getValue(r)) return false;
    return true;
  }
};

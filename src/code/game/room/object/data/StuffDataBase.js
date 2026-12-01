var StuffDataBase = class {
  static {
    __name(this, "StuffDataBase");
  }
  _flags = 0;
  _uniqueSerialNumber = 0;
  _uniqueSeriesSize = 0;
  set flags(e) {
    this._flags = e;
  }
  initializeFromIncomingMessage(e) {
    if ((this._flags & StuffDataFlags.UNIQUE_SERIAL_NUMBER) > 0) {
      this._uniqueSerialNumber = e.readInteger();
      this._uniqueSeriesSize = e.readInteger();
    }
  }
  initializeFromRoomObjectModel(e) {
    this._uniqueSerialNumber = e.getNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_SERIAL_NUMBER);
    this._uniqueSeriesSize = e.getNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_EDITION_SIZE);
  }
  writeRoomObjectModel(e) {
    e.setNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_SERIAL_NUMBER, this._uniqueSerialNumber);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_EDITION_SIZE, this._uniqueSeriesSize);
  }
  get uniqueSerialNumber() {
    return this._uniqueSerialNumber;
  }
  set uniqueSerialNumber(e) {
    this._uniqueSerialNumber = e;
  }
  get uniqueSeriesSize() {
    return this._uniqueSeriesSize;
  }
  set uniqueSeriesSize(e) {
    this._uniqueSeriesSize = e;
  }
  getLegacyString() {
    return "";
  }
  compare(e) {
    return false;
  }
  get rarityLevel() {
    return -1;
  }
  get contentsCount() {
    return 0;
  }
  get chestName() {
    return "";
  }
  get state() {
    let e = Number(this.getLegacyString());
    return Number.isNaN(e) ? -1 : e | 0;
  }
  getJSONValue(e) {
    try {
      let r = JSON.parse(this.getLegacyString())[e];
      return typeof r == "string" ? r : r == null ? "" : String(r);
    } catch {
      return "";
    }
  }
};

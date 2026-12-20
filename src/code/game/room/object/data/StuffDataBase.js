var StuffDataBase = class {
  static {
    __name(this, "StuffDataBase");
  }
  _flags = 0;
  _uniqueSerialNumber = 0;
  _uniqueSeriesSize = 0;
  set flags(flags) {
    this._flags = flags;
  }
  initializeFromIncomingMessage(wrapper) {
    if ((this._flags & StuffDataFlags.UNIQUE_SERIAL_NUMBER) > 0) {
      this._uniqueSerialNumber = wrapper.readInteger();
      this._uniqueSeriesSize = wrapper.readInteger();
    }
  }
  initializeFromRoomObjectModel(roomObjectModel) {
    this._uniqueSerialNumber = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_SERIAL_NUMBER);
    this._uniqueSeriesSize = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_EDITION_SIZE);
  }
  writeRoomObjectModel(roomObjectModelController) {
    roomObjectModelController.setNumber(
      RoomObjectVariableEnum.FURNITURE_UNIQUE_SERIAL_NUMBER,
      this._uniqueSerialNumber,
    );
    roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_UNIQUE_EDITION_SIZE, this._uniqueSeriesSize);
  }
  get uniqueSerialNumber() {
    return this._uniqueSerialNumber;
  }
  set uniqueSerialNumber(uniqueSerialNumber) {
    this._uniqueSerialNumber = uniqueSerialNumber;
  }
  get uniqueSeriesSize() {
    return this._uniqueSeriesSize;
  }
  set uniqueSeriesSize(uniqueSeriesSize) {
    this._uniqueSeriesSize = uniqueSeriesSize;
  }
  getLegacyString() {
    return "";
  }
  compare(stuffData) {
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
    let value = Number(this.getLegacyString());
    return Number.isNaN(value) ? -1 : value | 0;
  }
  getJSONValue(key) {
    try {
      let value = JSON.parse(this.getLegacyString())[key];
      return typeof value == "string" ? value : value == null ? "" : String(value);
    } catch {
      return "";
    }
  }
};

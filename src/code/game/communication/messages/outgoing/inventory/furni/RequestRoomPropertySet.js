var RequestRoomPropertySet = class {
  static {
    __name(this, "RequestRoomPropertySet");
  }
  constructor(stripId) {
    this._stripId = stripId;
  }
  getMessageArray() {
    return [this._stripId];
  }
  dispose() {}
};

var RequestRoomPropertySet = class {
  static {
    __name(this, "RequestRoomPropertySet");
  }
  constructor(e) {
    this._stripId = e;
  }
  getMessageArray() {
    return [this._stripId];
  }
  dispose() {}
};

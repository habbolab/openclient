var CameraSnapshotMessageParser = class {
  static {
    __name(this, "CameraSnapshotMessageParser");
  }
  _roomType = "";
  _roomId = 0;
  get roomType() {
    return this._roomType;
  }
  get roomId() {
    return this._roomId;
  }
  flush() {
    this._roomType = "";
    this._roomId = 0;
    return true;
  }
  parse(e) {
    this._roomType = e.readString();
    this._roomId = e.readInteger();
    return true;
  }
};

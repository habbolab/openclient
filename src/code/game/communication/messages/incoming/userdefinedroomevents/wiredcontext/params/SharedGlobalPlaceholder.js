var SharedGlobalPlaceholder = class {
  static {
    __name(this, "SharedGlobalPlaceholder");
  }
  _roomId;
  _roomName;
  _placeholderName;
  constructor(e) {
    this._roomId = e.readInteger();
    this._roomName = e.readString();
    this._placeholderName = e.readString();
  }
  get roomId() {
    return this._roomId;
  }
  get roomName() {
    return this._roomName;
  }
  get placeholderName() {
    return this._placeholderName;
  }
};

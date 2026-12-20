var SharedGlobalPlaceholder = class {
  static {
    __name(this, "SharedGlobalPlaceholder");
  }
  _roomId;
  _roomName;
  _placeholderName;
  constructor(wrapper) {
    this._roomId = wrapper.readInteger();
    this._roomName = wrapper.readString();
    this._placeholderName = wrapper.readString();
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

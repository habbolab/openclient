var RoomSettingsErrorMessageParser = class {
  static {
    __name(this, "RoomSettingsErrorMessageParser");
  }
  _roomId = 0;
  _errorCode = 0;
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    this._errorCode = wrapper.readInteger();
    return true;
  }
  flush() {
    this._roomId = 0;
    this._errorCode = 0;
    return true;
  }
  get roomId() {
    return this._roomId;
  }
  get errorCode() {
    return this._errorCode;
  }
};

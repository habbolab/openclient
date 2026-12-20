var RoomSettingsSaveErrorMessageParser = class {
  static {
    __name(this, "RoomSettingsSaveErrorMessageParser");
  }
  static ERROR_INVALID_CATEGORY = 6;
  static ERROR_INVALID_DESCRIPTION = 9;
  static ERROR_INVALID_DOOR_MODE = 3;
  static ERROR_INVALID_NAME = 7;
  static ERROR_INVALID_PASSWORD = 5;
  static ERROR_INVALID_TAG = 11;
  static ERROR_INVALID_USER_LIMIT = 4;
  static ERROR_CUSTOM_MESSAGE = 16;
  static ERROR_NON_USER_CHOOSABLE_TAG = 12;
  static ERROR_NOT_OWNER = 2;
  static ERROR_ROOM_NOT_FOUND = 1;
  static ERROR_TOO_MANY_CHARACTERS_IN_TAG = 13;
  static ERROR_UNACCEPTABLE_DESCRIPTION = 10;
  static ERROR_UNACCEPTABLE_NAME = 8;
  _roomId = 0;
  _errorCode = 0;
  _info = "";
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    this._errorCode = wrapper.readInteger();
    this._info = wrapper.readString();
    return true;
  }
  flush() {
    return true;
  }
  get roomId() {
    return this._roomId;
  }
  get errorCode() {
    return this._errorCode;
  }
  get info() {
    return this._info;
  }
};

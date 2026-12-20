var WiredMenuErrorMessageParser = class {
  static {
    __name(this, "WiredMenuErrorMessageParser");
  }
  static WIRED_MENU_ERROR_ROOM_NOT_FOUND = 2;
  static ERROR_OBJECT_NOT_FOUND = 0;
  static ERROR_NO_RIGHTS = 1;
  static ERROR_INVALID_REQUEST = 3;
  static ERROR_NOT_ENABLED = 4;
  static ERROR_LIMIT_REACHED = 5;
  static ERROR_INTERNAL = 6;
  static ERROR_RATE_LIMITED = 7;
  _errorCode = 0;
  flush() {
    this._errorCode = 0;
    return true;
  }
  parse(wrapper) {
    this._errorCode = wrapper.readShort();
    return true;
  }
  get errorCode() {
    return this._errorCode;
  }
};

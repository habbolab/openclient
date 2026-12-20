var ChangeUserNameResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChangeUserNameResultMessageEvent");
  }
  static NAME_OK = 0;
  static ERROR_NAME_REQUIRED = 1;
  static ERROR_NAME_TOO_SHORT = 2;
  static ERROR_NAME_TOO_LONG = 3;
  static ERROR_NAME_NOT_VALID = 4;
  static ERROR_NAME_IN_USE = 5;
  static ERROR_NAME_CHANGE_NOT_ALLOWED = 6;
  static ERROR_MERGE_HOTEL_DOWN = 7;
  constructor(callback) {
    super(callback, ChangeUserNameResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

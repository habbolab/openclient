var CheckUserNameResultMessageEvent = class CheckUserNameResultMessageEvent extends CoreMessageEvent {
  static {
    __name(this, "CheckUserNameResultMessageEvent");
  }
  static NAME_OK = 0;
  static ERROR_NAME_REQUIRED = 1;
  static ERROR_NAME_TOO_SHORT = 2;
  static ERROR_NAME_TOO_LONG = 3;
  static ERROR_NAME_NOT_VALID = 4;
  static ERROR_NAME_IN_USE = 5;
  static ERROR_NAME_CHANGE_NOT_ALLOWED = 6;
  constructor(callback, forNameChange = false) {
    super((message) => {
      if (message instanceof CheckUserNameResultMessageEvent && message.getParser()?.forNameChange === forNameChange)
        return callback(message);
    }, CheckUserNameResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

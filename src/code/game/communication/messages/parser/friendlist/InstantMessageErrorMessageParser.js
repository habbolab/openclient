var InstantMessageErrorMessageParser = class {
  static {
    __name(this, "InstantMessageErrorMessageParser");
  }
  _errorCode = 0;
  _userId = 0;
  _message = "";
  get errorCode() {
    return this._errorCode;
  }
  get userId() {
    return this._userId;
  }
  get message() {
    return this._message;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._errorCode = e.readInteger();
    this._userId = e.readInteger();
    this._message = e.readString();
    return true;
  }
};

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
  parse(wrapper) {
    this._errorCode = wrapper.readInteger();
    this._userId = wrapper.readInteger();
    this._message = wrapper.readString();
    return true;
  }
};

var MessengerErrorMessageParser = class {
  static {
    __name(this, "MessengerErrorMessageParser");
  }
  _clientMessageId = 0;
  _errorCode = 0;
  get clientMessageId() {
    return this._clientMessageId;
  }
  get errorCode() {
    return this._errorCode;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._clientMessageId = e.readInteger();
    this._errorCode = e.readInteger();
    return true;
  }
};

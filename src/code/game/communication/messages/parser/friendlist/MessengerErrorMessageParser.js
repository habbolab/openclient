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
  parse(wrapper) {
    this._clientMessageId = wrapper.readInteger();
    this._errorCode = wrapper.readInteger();
    return true;
  }
};

var ErrorReportMessageParser = class {
  static {
    __name(this, "ErrorReportMessageParser");
  }
  _errorCode = 0;
  _messageId = 0;
  _timestamp = null;
  get errorCode() {
    return this._errorCode;
  }
  get messageId() {
    return this._messageId;
  }
  get timestamp() {
    return this._timestamp;
  }
  flush() {
    this._errorCode = 0;
    this._messageId = 0;
    this._timestamp = null;
    return true;
  }
  parse(e) {
    this._messageId = e.readInteger();
    this._errorCode = e.readInteger();
    this._timestamp = e.readString();
    return true;
  }
};

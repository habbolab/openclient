var GenericErrorParser = class {
  static {
    __name(this, "GenericErrorParser");
  }
  _errorCode = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._errorCode = e.readInteger();
    return true;
  }
  get errorCode() {
    return this._errorCode;
  }
};

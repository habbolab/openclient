var GenericErrorParser = class {
  static {
    __name(this, "GenericErrorParser");
  }
  _errorCode = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._errorCode = wrapper.readInteger();
    return true;
  }
  get errorCode() {
    return this._errorCode;
  }
};

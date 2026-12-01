var PetPlacingErrorParser = class {
  static {
    __name(this, "PetPlacingErrorParser");
  }
  _errorCode = -1;
  get errorCode() {
    return this._errorCode;
  }
  flush() {
    this._errorCode = -1;
    return true;
  }
  parse(e) {
    return e ? ((this._errorCode = e.readInteger()), true) : false;
  }
};

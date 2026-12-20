var Perk = class {
  static {
    __name(this, "Perk");
  }
  _code = "";
  _isAllowed = false;
  _errorMessage = "";
  get code() {
    return this._code;
  }
  set code(code) {
    this._code = code;
  }
  get isAllowed() {
    return this._isAllowed;
  }
  set isAllowed(isAllowed) {
    this._isAllowed = isAllowed;
  }
  get errorMessage() {
    return this._errorMessage;
  }
  set errorMessage(errorMessage) {
    this._errorMessage = errorMessage;
  }
};

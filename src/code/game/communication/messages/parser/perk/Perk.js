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
  set code(e) {
    this._code = e;
  }
  get isAllowed() {
    return this._isAllowed;
  }
  set isAllowed(e) {
    this._isAllowed = e;
  }
  get errorMessage() {
    return this._errorMessage;
  }
  set errorMessage(e) {
    this._errorMessage = e;
  }
};

var UserRightsMessageParser = class {
  static {
    __name(this, "UserRightsMessageParser");
  }
  _clubLevel = 0;
  _securityLevel = 0;
  _isAmbassador = false;
  flush() {
    return true;
  }
  parse(e) {
    this._clubLevel = e.readInteger();
    this._securityLevel = e.readInteger();
    this._isAmbassador = e.readBoolean();
    return true;
  }
  get clubLevel() {
    return this._clubLevel;
  }
  get securityLevel() {
    return this._securityLevel;
  }
  get isAmbassador() {
    return this._isAmbassador;
  }
};

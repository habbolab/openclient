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
  parse(wrapper) {
    this._clubLevel = wrapper.readInteger();
    this._securityLevel = wrapper.readInteger();
    this._isAmbassador = wrapper.readBoolean();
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

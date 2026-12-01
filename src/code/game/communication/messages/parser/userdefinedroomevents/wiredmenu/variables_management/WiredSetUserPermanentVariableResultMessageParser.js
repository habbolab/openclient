var WiredSetUserPermanentVariableResultMessageParser = class {
  static {
    __name(this, "WiredSetUserPermanentVariableResultMessageParser");
  }
  _success = false;
  flush() {
    this._success = false;
    return true;
  }
  parse(e) {
    this._success = e.readBoolean();
    return true;
  }
  get success() {
    return this._success;
  }
};

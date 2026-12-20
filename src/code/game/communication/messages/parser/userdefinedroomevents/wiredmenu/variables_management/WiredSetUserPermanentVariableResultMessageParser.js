var WiredSetUserPermanentVariableResultMessageParser = class {
  static {
    __name(this, "WiredSetUserPermanentVariableResultMessageParser");
  }
  _success = false;
  flush() {
    this._success = false;
    return true;
  }
  parse(wrapper) {
    this._success = wrapper.readBoolean();
    return true;
  }
  get success() {
    return this._success;
  }
};

var TeleportRelinkResultMessageParser = class {
  static {
    __name(this, "TeleportRelinkResultMessageParser");
  }
  _success = false;
  get success() {
    return this._success;
  }
  flush() {
    this._success = false;
    return true;
  }
  parse(wrapper) {
    this._success = wrapper.readShort() === 0;
    return true;
  }
};

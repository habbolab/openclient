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
  parse(e) {
    this._success = e.readShort() === 0;
    return true;
  }
};

var InfoFeedEnableMessageParser = class {
  static {
    __name(this, "InfoFeedEnableMessageParser");
  }
  _enabled = false;
  get enabled() {
    return this._enabled;
  }
  flush() {
    this._enabled = false;
    return true;
  }
  parse(e) {
    this._enabled = e.readBoolean();
    return true;
  }
};

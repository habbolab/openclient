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
  parse(wrapper) {
    this._enabled = wrapper.readBoolean();
    return true;
  }
};

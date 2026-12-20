var WiredRewardResultMessageParser = class {
  static {
    __name(this, "WiredRewardResultMessageParser");
  }
  _reason = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._reason = wrapper.readInteger();
    return true;
  }
  get reason() {
    return this._reason;
  }
};

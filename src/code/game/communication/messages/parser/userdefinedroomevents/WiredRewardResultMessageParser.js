var WiredRewardResultMessageParser = class {
  static {
    __name(this, "WiredRewardResultMessageParser");
  }
  _reason = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._reason = e.readInteger();
    return true;
  }
  get reason() {
    return this._reason;
  }
};

var GuideSessionEndedMessageParser = class {
  static {
    __name(this, "GuideSessionEndedMessageParser");
  }
  _endReason = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._endReason = wrapper.readInteger();
    return true;
  }
  get endReason() {
    return this._endReason;
  }
};

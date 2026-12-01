var GuideSessionEndedMessageParser = class {
  static {
    __name(this, "GuideSessionEndedMessageParser");
  }
  _endReason = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._endReason = e.readInteger();
    return true;
  }
  get endReason() {
    return this._endReason;
  }
};

var WiredTradeCancelledMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTradeCancelledMessageEvent");
  }
  constructor(e) {
    super(e, WiredTradeCancelledMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

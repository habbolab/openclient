var WiredTradeCancelledMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTradeCancelledMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredTradeCancelledMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

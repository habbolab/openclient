var WiredTradeCompletedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTradeCompletedMessageEvent");
  }
  constructor(e) {
    super(e, WiredTradeCompletedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

var WiredTradeCompletedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTradeCompletedMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredTradeCompletedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

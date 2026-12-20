var WiredTradeInitiateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTradeInitiateMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredTradeInitiateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

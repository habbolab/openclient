var WiredTradeInitiateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTradeInitiateMessageEvent");
  }
  constructor(e) {
    super(e, WiredTradeInitiateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

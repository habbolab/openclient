var WiredTradeItemsUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTradeItemsUpdateMessageEvent");
  }
  constructor(e) {
    super(e, WiredTradeItemsUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

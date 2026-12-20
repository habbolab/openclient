var WiredTradeItemsUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTradeItemsUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredTradeItemsUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

var WiredTradeTransactionNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTradeTransactionNotificationMessageEvent");
  }
  constructor(e) {
    super(e, WiredTradeTransactionNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

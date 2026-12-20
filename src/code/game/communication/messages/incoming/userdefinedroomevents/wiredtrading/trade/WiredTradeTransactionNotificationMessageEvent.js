var WiredTradeTransactionNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTradeTransactionNotificationMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredTradeTransactionNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

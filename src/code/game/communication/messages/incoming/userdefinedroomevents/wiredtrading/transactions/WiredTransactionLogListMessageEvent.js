var WiredTransactionLogListMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTransactionLogListMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredTransactionLogListMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

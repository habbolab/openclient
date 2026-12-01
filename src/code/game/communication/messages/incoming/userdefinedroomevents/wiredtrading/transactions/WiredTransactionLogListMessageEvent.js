var WiredTransactionLogListMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTransactionLogListMessageEvent");
  }
  constructor(e) {
    super(e, WiredTransactionLogListMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

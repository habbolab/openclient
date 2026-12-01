var WiredTransactionLogDetailsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTransactionLogDetailsMessageEvent");
  }
  constructor(e) {
    super(e, WiredTransactionLogDetailsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

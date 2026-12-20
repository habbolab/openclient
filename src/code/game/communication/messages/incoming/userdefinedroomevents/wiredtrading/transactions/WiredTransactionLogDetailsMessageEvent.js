var WiredTransactionLogDetailsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTransactionLogDetailsMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredTransactionLogDetailsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

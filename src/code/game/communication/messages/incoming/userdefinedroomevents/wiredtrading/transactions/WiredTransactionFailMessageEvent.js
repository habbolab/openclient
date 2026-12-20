var WiredTransactionFailMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTransactionFailMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredTransactionFailMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

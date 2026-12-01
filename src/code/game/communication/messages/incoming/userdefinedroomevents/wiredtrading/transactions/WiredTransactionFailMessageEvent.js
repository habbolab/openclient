var WiredTransactionFailMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTransactionFailMessageEvent");
  }
  constructor(e) {
    super(e, WiredTransactionFailMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

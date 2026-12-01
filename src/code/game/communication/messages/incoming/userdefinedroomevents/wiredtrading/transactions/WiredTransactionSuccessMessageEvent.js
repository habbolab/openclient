var WiredTransactionSuccessMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTransactionSuccessMessageEvent");
  }
  constructor(e) {
    super(e, WiredTransactionSuccessMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

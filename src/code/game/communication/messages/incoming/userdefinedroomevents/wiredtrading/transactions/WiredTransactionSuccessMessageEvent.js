var WiredTransactionSuccessMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredTransactionSuccessMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredTransactionSuccessMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

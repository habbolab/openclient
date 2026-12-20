var PurchaseErrorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PurchaseErrorMessageEvent");
  }
  constructor(callback) {
    super(callback, PurchaseErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

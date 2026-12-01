var PurchaseErrorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PurchaseErrorMessageEvent");
  }
  constructor(e) {
    super(e, PurchaseErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

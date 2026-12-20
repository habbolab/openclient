var PurchaseOKMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PurchaseOKMessageEvent");
  }
  constructor(callback) {
    super(callback, PurchaseOKMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

var PurchaseOKMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PurchaseOKMessageEvent");
  }
  constructor(e) {
    super(e, PurchaseOKMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

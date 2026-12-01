var PurchaseNotAllowedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PurchaseNotAllowedMessageEvent");
  }
  constructor(e) {
    super(e, PurchaseNotAllowedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

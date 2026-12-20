var PurchaseNotAllowedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PurchaseNotAllowedMessageEvent");
  }
  constructor(callback) {
    super(callback, PurchaseNotAllowedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

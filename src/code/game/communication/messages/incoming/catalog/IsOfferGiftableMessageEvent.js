var IsOfferGiftableMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IsOfferGiftableMessageEvent");
  }
  constructor(callback) {
    super(callback, IsOfferGiftableMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

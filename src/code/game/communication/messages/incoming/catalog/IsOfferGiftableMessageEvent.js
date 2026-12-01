var IsOfferGiftableMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IsOfferGiftableMessageEvent");
  }
  constructor(e) {
    super(e, IsOfferGiftableMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

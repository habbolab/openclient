var ProductOfferEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ProductOfferEvent");
  }
  constructor(e) {
    super(e, ProductOfferMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

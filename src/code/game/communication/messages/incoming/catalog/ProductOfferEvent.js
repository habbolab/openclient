var ProductOfferEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ProductOfferEvent");
  }
  constructor(callback) {
    super(callback, ProductOfferMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

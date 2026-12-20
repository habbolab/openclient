var FurniRentOrBuyoutOfferMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniRentOrBuyoutOfferMessageEvent");
  }
  constructor(callback) {
    super(callback, FurniRentOrBuyoutOfferMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

var FurniRentOrBuyoutOfferMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniRentOrBuyoutOfferMessageEvent");
  }
  constructor(e) {
    super(e, FurniRentOrBuyoutOfferMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

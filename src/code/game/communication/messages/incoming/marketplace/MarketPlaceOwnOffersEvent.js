var MarketPlaceOwnOffersEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketPlaceOwnOffersEvent");
  }
  constructor(e) {
    super(e, MarketPlaceOwnOffersParser);
  }
  getParser() {
    return this._parser;
  }
};

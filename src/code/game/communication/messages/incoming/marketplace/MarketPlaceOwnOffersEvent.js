var MarketPlaceOwnOffersEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketPlaceOwnOffersEvent");
  }
  constructor(callback) {
    super(callback, MarketPlaceOwnOffersParser);
  }
  getParser() {
    return this._parser;
  }
};

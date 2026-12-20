var MarketPlaceOffersEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketPlaceOffersEvent");
  }
  constructor(callback) {
    super(callback, MarketPlaceOffersParser);
  }
  getParser() {
    return this._parser;
  }
};

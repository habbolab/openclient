var MarketPlaceOffersEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketPlaceOffersEvent");
  }
  constructor(e) {
    super(e, MarketPlaceOffersParser);
  }
  getParser() {
    return this._parser;
  }
};

var MarketplaceCancelAllOffersResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceCancelAllOffersResultEvent");
  }
  constructor(callback) {
    super(callback, MarketplaceCancelAllOffersResultParser);
  }
  getParser() {
    return this._parser;
  }
};

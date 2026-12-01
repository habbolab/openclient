var MarketplaceCancelAllOffersResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceCancelAllOffersResultEvent");
  }
  constructor(e) {
    super(e, MarketplaceCancelAllOffersResultParser);
  }
  getParser() {
    return this._parser;
  }
};

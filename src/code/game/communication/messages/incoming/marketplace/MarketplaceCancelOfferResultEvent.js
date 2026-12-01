var MarketplaceCancelOfferResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceCancelOfferResultEvent");
  }
  constructor(e) {
    super(e, MarketplaceCancelOfferResultParser);
  }
  getParser() {
    return this._parser;
  }
};

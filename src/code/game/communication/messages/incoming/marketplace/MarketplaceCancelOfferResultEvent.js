var MarketplaceCancelOfferResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceCancelOfferResultEvent");
  }
  constructor(callback) {
    super(callback, MarketplaceCancelOfferResultParser);
  }
  getParser() {
    return this._parser;
  }
};

var MarketplaceBuyOfferResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceBuyOfferResultEvent");
  }
  constructor(callback) {
    super(callback, MarketplaceBuyOfferResultParser);
  }
  getParser() {
    return this._parser;
  }
};

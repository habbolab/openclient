var MarketplaceBuyOfferResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceBuyOfferResultEvent");
  }
  constructor(e) {
    super(e, MarketplaceBuyOfferResultParser);
  }
  getParser() {
    return this._parser;
  }
};

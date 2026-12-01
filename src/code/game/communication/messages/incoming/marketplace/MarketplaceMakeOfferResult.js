var MarketplaceMakeOfferResult = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceMakeOfferResult");
  }
  constructor(e) {
    super(e, MarketplaceMakeOfferResultParser);
  }
  getParser() {
    return this._parser;
  }
};

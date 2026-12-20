var MarketplaceMakeOfferResult = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceMakeOfferResult");
  }
  constructor(callback) {
    super(callback, MarketplaceMakeOfferResultParser);
  }
  getParser() {
    return this._parser;
  }
};

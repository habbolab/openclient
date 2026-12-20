var MarketplaceCanMakeOfferResult = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceCanMakeOfferResult");
  }
  constructor(callback) {
    super(callback, MarketplaceCanMakeOfferResultParser);
  }
  getParser() {
    return this._parser;
  }
};

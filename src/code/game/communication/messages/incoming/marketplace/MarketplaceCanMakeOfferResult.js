var MarketplaceCanMakeOfferResult = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceCanMakeOfferResult");
  }
  constructor(e) {
    super(e, MarketplaceCanMakeOfferResultParser);
  }
  getParser() {
    return this._parser;
  }
};

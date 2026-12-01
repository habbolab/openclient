var MarketplaceItemStatsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceItemStatsEvent");
  }
  constructor(e) {
    super(e, MarketplaceItemStatsParser);
  }
  getParser() {
    return this._parser;
  }
};

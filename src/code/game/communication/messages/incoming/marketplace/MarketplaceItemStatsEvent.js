var MarketplaceItemStatsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceItemStatsEvent");
  }
  constructor(callback) {
    super(callback, MarketplaceItemStatsParser);
  }
  getParser() {
    return this._parser;
  }
};

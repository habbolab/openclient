var MarketplaceConfigurationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceConfigurationEvent");
  }
  constructor(callback) {
    super(callback, MarketplaceConfigurationParser);
  }
  getParser() {
    return this._parser;
  }
};

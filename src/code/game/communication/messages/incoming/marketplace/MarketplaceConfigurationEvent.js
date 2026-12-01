var MarketplaceConfigurationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceConfigurationEvent");
  }
  constructor(e) {
    super(e, MarketplaceConfigurationParser);
  }
  getParser() {
    return this._parser;
  }
};

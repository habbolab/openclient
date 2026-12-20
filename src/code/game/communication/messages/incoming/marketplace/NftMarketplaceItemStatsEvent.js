var NftMarketplaceItemStatsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftMarketplaceItemStatsEvent");
  }
  constructor(callback) {
    super(callback, NftMarketplaceItemStatsParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: NftMarketplaceItemStatsParser });
  }
};

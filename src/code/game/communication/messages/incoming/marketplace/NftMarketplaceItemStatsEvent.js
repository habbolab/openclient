var NftMarketplaceItemStatsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftMarketplaceItemStatsEvent");
  }
  constructor(e) {
    super(e, NftMarketplaceItemStatsParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: NftMarketplaceItemStatsParser });
  }
};

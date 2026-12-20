var NftMarketplaceMakeOfferResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftMarketplaceMakeOfferResultEvent");
  }
  constructor(callback) {
    super(callback, NftMarketplaceMakeOfferResultParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: NftMarketplaceMakeOfferResultParser });
  }
};

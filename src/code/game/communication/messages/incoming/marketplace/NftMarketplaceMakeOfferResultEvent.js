var NftMarketplaceMakeOfferResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftMarketplaceMakeOfferResultEvent");
  }
  constructor(e) {
    super(e, NftMarketplaceMakeOfferResultParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: NftMarketplaceMakeOfferResultParser });
  }
};

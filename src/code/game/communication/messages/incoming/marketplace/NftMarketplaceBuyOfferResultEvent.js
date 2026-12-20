var NftMarketplaceBuyOfferResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftMarketplaceBuyOfferResultEvent");
  }
  constructor(callback) {
    super(callback, NftMarketplaceBuyOfferResultParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: NftMarketplaceBuyOfferResultParser });
  }
};

var NftMarketplaceBuyOfferResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftMarketplaceBuyOfferResultEvent");
  }
  constructor(e) {
    super(e, NftMarketplaceBuyOfferResultParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: NftMarketplaceBuyOfferResultParser });
  }
};

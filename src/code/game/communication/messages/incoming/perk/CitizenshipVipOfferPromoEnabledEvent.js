var CitizenshipVipOfferPromoEnabledEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CitizenshipVipOfferPromoEnabledEvent");
  }
  constructor(e) {
    super(e, CitizenshipVipOfferPromoEnabledMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

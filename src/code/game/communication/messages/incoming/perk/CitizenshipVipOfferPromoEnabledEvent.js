var CitizenshipVipOfferPromoEnabledEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CitizenshipVipOfferPromoEnabledEvent");
  }
  constructor(callback) {
    super(callback, CitizenshipVipOfferPromoEnabledMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

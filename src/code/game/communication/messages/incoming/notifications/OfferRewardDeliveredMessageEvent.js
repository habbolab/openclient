var OfferRewardDeliveredMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OfferRewardDeliveredMessageEvent");
  }
  constructor(e) {
    super(e, OfferRewardDeliveredMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

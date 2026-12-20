var OfferRewardDeliveredMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OfferRewardDeliveredMessageEvent");
  }
  constructor(callback) {
    super(callback, OfferRewardDeliveredMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

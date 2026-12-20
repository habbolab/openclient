var RewardTrackPremiumPurchaseResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RewardTrackPremiumPurchaseResultMessageEvent");
  }
  constructor(callback) {
    super(callback, RewardTrackPremiumPurchaseResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

var RewardTrackPremiumPurchaseResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RewardTrackPremiumPurchaseResultMessageEvent");
  }
  constructor(e) {
    super(e, RewardTrackPremiumPurchaseResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

var IncomeRewardClaimResponseMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IncomeRewardClaimResponseMessageEvent");
  }
  constructor(callback) {
    super(callback, IncomeRewardClaimResponseMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};

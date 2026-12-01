var IncomeRewardClaimResponseMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IncomeRewardClaimResponseMessageEvent");
  }
  constructor(e) {
    super(e, IncomeRewardClaimResponseMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};

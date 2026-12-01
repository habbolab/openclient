var IncomeRewardStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IncomeRewardStatusMessageEvent");
  }
  constructor(e) {
    super(e, IncomeRewardStatusMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};

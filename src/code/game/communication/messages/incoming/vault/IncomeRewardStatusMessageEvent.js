var IncomeRewardStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IncomeRewardStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, IncomeRewardStatusMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};

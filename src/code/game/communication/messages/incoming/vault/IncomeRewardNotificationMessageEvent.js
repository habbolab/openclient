var IncomeRewardNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IncomeRewardNotificationMessageEvent");
  }
  constructor(e) {
    super(e, IncomeRewardNotificationMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};

var IncomeRewardNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IncomeRewardNotificationMessageEvent");
  }
  constructor(callback) {
    super(callback, IncomeRewardNotificationMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};

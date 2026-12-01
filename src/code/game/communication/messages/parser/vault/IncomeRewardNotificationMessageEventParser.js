var IncomeRewardNotificationMessageEventParser = class {
  static {
    __name(this, "IncomeRewardNotificationMessageEventParser");
  }
  _rewardCategory = 0;
  parse(e) {
    this._rewardCategory = e.readByte();
    return true;
  }
  flush() {
    return true;
  }
  get rewardCategory() {
    return this._rewardCategory;
  }
};

var IncomeRewardNotificationMessageEventParser = class {
  static {
    __name(this, "IncomeRewardNotificationMessageEventParser");
  }
  _rewardCategory = 0;
  parse(wrapper) {
    this._rewardCategory = wrapper.readByte();
    return true;
  }
  flush() {
    return true;
  }
  get rewardCategory() {
    return this._rewardCategory;
  }
};

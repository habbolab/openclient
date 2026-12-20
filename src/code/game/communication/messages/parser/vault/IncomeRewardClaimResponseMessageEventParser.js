var IncomeRewardClaimResponseMessageEventParser = class {
  static {
    __name(this, "IncomeRewardClaimResponseMessageEventParser");
  }
  _rewardCategory = 0;
  _result = false;
  parse(wrapper) {
    this._rewardCategory = wrapper.readByte();
    this._result = wrapper.readBoolean();
    return true;
  }
  flush() {
    return true;
  }
  get rewardCategory() {
    return this._rewardCategory;
  }
  get result() {
    return this._result;
  }
};

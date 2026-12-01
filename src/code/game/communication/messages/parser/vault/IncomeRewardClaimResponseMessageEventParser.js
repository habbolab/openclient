var IncomeRewardClaimResponseMessageEventParser = class {
  static {
    __name(this, "IncomeRewardClaimResponseMessageEventParser");
  }
  _rewardCategory = 0;
  _result = false;
  parse(e) {
    this._rewardCategory = e.readByte();
    this._result = e.readBoolean();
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

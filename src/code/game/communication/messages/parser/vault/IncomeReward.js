var IncomeReward = class {
  static {
    __name(this, "IncomeReward");
  }
  _rewardCategory;
  _rewardType;
  _amount;
  _productCode;
  constructor(e, t, r, a) {
    this._rewardCategory = e;
    this._rewardType = t;
    this._amount = r;
    this._productCode = a;
  }
  get rewardCategory() {
    return this._rewardCategory;
  }
  get rewardType() {
    return this._rewardType;
  }
  get amount() {
    return this._amount;
  }
  get productCode() {
    return this._productCode;
  }
};

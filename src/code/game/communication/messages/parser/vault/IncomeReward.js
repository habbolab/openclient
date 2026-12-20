var IncomeReward = class {
  static {
    __name(this, "IncomeReward");
  }
  _rewardCategory;
  _rewardType;
  _amount;
  _productCode;
  constructor(rewardCategory, rewardType, amount, productCode) {
    this._rewardCategory = rewardCategory;
    this._rewardType = rewardType;
    this._amount = amount;
    this._productCode = productCode;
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

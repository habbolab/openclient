var IncomeRewardClaimMessageComposer = class {
  static {
    __name(this, "IncomeRewardClaimMessageComposer");
  }
  _data = [];
  constructor(rewardCategory) {
    this._data.push(new Byte(rewardCategory));
  }
  get disposed() {
    return this._data === null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};

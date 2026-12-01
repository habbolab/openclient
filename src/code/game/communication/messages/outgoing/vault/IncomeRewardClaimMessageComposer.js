var IncomeRewardClaimMessageComposer = class {
  static {
    __name(this, "IncomeRewardClaimMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(new Byte(e));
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

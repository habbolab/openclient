var PurchaseRewardTrackPremiumMessageComposer = class {
  static {
    __name(this, "PurchaseRewardTrackPremiumMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};

var PurchaseRewardTrackPremiumMessageComposer = class {
  static {
    __name(this, "PurchaseRewardTrackPremiumMessageComposer");
  }
  _array = [];
  constructor(trackId) {
    this._array.push(trackId);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};

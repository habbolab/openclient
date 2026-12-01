var ClaimRewardTrackPrizeMessageComposer = class {
  static {
    __name(this, "ClaimRewardTrackPrizeMessageComposer");
  }
  _array = [];
  constructor(e, t) {
    this._array.push(e);
    this._array.push(t);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};

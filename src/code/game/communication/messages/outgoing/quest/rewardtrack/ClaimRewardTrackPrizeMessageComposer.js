var ClaimRewardTrackPrizeMessageComposer = class {
  static {
    __name(this, "ClaimRewardTrackPrizeMessageComposer");
  }
  _array = [];
  constructor(trackId, prizeId) {
    this._array.push(trackId);
    this._array.push(prizeId);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};

var RewardTrackTaskLevel = class {
  static {
    __name(this, "RewardTrackTaskLevel");
  }
  _requiredCount;
  _pointsReward;
  _premium;
  constructor(e) {
    this._requiredCount = e.requiredCount;
    this._pointsReward = e.pointsReward;
    this._premium = e.premium;
  }
  get requiredCount() {
    return this._requiredCount;
  }
  get pointsReward() {
    return this._pointsReward;
  }
  get premium() {
    return this._premium;
  }
};

var RewardTrackTaskLevelData = class {
  static {
    __name(this, "RewardTrackTaskLevelData");
  }
  _requiredCount;
  _pointsReward;
  _premium;
  constructor(e) {
    this._requiredCount = e.readInteger();
    this._pointsReward = e.readInteger();
    this._premium = e.readBoolean();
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

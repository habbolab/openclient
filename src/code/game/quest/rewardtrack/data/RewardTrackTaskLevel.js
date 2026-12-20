var RewardTrackTaskLevel = class {
  static {
    __name(this, "RewardTrackTaskLevel");
  }
  _requiredCount;
  _pointsReward;
  _premium;
  constructor(rewardTrackTaskLevelData) {
    this._requiredCount = rewardTrackTaskLevelData.requiredCount;
    this._pointsReward = rewardTrackTaskLevelData.pointsReward;
    this._premium = rewardTrackTaskLevelData.premium;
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

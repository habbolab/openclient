var RewardTrackTaskLevelData = class {
  static {
    __name(this, "RewardTrackTaskLevelData");
  }
  _requiredCount;
  _pointsReward;
  _premium;
  constructor(wrapper) {
    this._requiredCount = wrapper.readInteger();
    this._pointsReward = wrapper.readInteger();
    this._premium = wrapper.readBoolean();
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

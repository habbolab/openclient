var RewardTrackTask = class {
  constructor(track, rewardTrackTaskData) {
    this._track = track;
    this._id = rewardTrackTaskData.id;
    this._actionType = rewardTrackTaskData.actionType;
    this._parameter = rewardTrackTaskData.parameter;
    this._progressCount = rewardTrackTaskData.progressCount;
    this._premium = rewardTrackTaskData.premium;
    this._levels = [];
    for (let taskReward of rewardTrackTaskData.taskRewards) this._levels.push(new RewardTrackTaskLevel(taskReward));
  }
  static {
    __name(this, "RewardTrackTask");
  }
  _id;
  _actionType;
  _parameter;
  _progressCount;
  _premium;
  _levels;
  get isComplete() {
    for (let level of this._levels) if (this._progressCount < level.requiredCount) return false;
    return true;
  }
  get hasProgress() {
    return this._progressCount > 0;
  }
  get activeLevelIndex() {
    for (let i = 0; i < this._levels.length; i++) if (this._progressCount < this._levels[i].requiredCount) return i;
    return this._levels.length - 1;
  }
  get activeLevel() {
    let activeLevelIndex = this.activeLevelIndex;
    if (activeLevelIndex < 0 || activeLevelIndex >= this._levels.length)
      throw new RangeError("Reward track task has no active level");
    return this._levels[activeLevelIndex];
  }
  progressRatioFor(rewardTrackTaskLevel) {
    return rewardTrackTaskLevel.requiredCount <= 0
      ? 1
      : Math.max(0, Math.min(1, this._progressCount / rewardTrackTaskLevel.requiredCount));
  }
  get hasPremiumLevels() {
    for (let level of this._levels) if (level.premium) return true;
    return false;
  }
  get track() {
    return this._track;
  }
  get id() {
    return this._id;
  }
  get actionType() {
    return this._actionType;
  }
  get parameter() {
    return this._parameter;
  }
  get progressCount() {
    return this._progressCount;
  }
  set progressCount(progressCount) {
    this._progressCount = progressCount;
  }
  get premium() {
    return this._premium;
  }
  get levels() {
    return this._levels;
  }
};

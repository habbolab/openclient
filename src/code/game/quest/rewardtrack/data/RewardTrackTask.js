var RewardTrackTask = class {
  constructor(e, t) {
    this._track = e;
    this._id = t.id;
    this._actionType = t.actionType;
    this._parameter = t.parameter;
    this._progressCount = t.progressCount;
    this._premium = t.premium;
    this._levels = [];
    for (let r of t.taskRewards) this._levels.push(new RewardTrackTaskLevel(r));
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
    for (let e of this._levels) if (this._progressCount < e.requiredCount) return false;
    return true;
  }
  get hasProgress() {
    return this._progressCount > 0;
  }
  get activeLevelIndex() {
    for (let e = 0; e < this._levels.length; e++) if (this._progressCount < this._levels[e].requiredCount) return e;
    return this._levels.length - 1;
  }
  get activeLevel() {
    let e = this.activeLevelIndex;
    if (e < 0 || e >= this._levels.length) throw new RangeError("Reward track task has no active level");
    return this._levels[e];
  }
  progressRatioFor(e) {
    return e.requiredCount <= 0 ? 1 : Math.max(0, Math.min(1, this._progressCount / e.requiredCount));
  }
  get hasPremiumLevels() {
    for (let e of this._levels) if (e.premium) return true;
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
  set progressCount(e) {
    this._progressCount = e;
  }
  get premium() {
    return this._premium;
  }
  get levels() {
    return this._levels;
  }
};

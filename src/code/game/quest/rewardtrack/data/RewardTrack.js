var RewardTrack = class {
  static {
    __name(this, "RewardTrack");
  }
  _id;
  _theme;
  _points;
  _hasPremiumConfig;
  _taskPointsBoost;
  _instantPoints;
  _costDiamonds;
  _costCredits;
  _premium;
  _complete;
  _premiumComplete;
  _tasks;
  _prizes;
  constructor(rewardTrackData) {
    this._id = rewardTrackData.id;
    this._theme = rewardTrackData.theme;
    this._points = rewardTrackData.points;
    this._hasPremiumConfig = rewardTrackData.hasPremiumConfig;
    this._taskPointsBoost = rewardTrackData.taskPointsBoost;
    this._instantPoints = rewardTrackData.instantPoints;
    this._costDiamonds = rewardTrackData.costDiamonds;
    this._costCredits = rewardTrackData.costCredits;
    this._premium = rewardTrackData.premium;
    this._complete = rewardTrackData.complete;
    this._premiumComplete = rewardTrackData.premiumComplete;
    this._tasks = [];
    for (let t of rewardTrackData.tasks) this._tasks.push(new RewardTrackTask(this, t));
    this._prizes = [];
    for (let t of rewardTrackData.prizes) this._prizes.push(new RewardTrackPrize(t));
    this.refreshDerivedState();
  }
  updateProgress(e, t, points) {
    this._points = points;
    let taskById = this.getTaskById(e);
    if (taskById !== null) {
      taskById.progressCount = t;
    }
    this.refreshDerivedState();
    return taskById;
  }
  markPrizeClaimed(e) {
    let prizeById = this.getPrizeById(e);
    if (prizeById !== null) {
      prizeById.claimed = true;
    }
    this.refreshDerivedState();
    return prizeById;
  }
  markPremiumPurchased(points) {
    this._premium = true;
    this._points = points;
    this.refreshDerivedState();
  }
  refreshDerivedState() {
    for (let r of this._prizes) r.refreshAvailability(this);
    let e = true;
    let t = true;
    for (let r of this._prizes) {
      if (!r.premium && !r.claimed) {
        e = false;
      }
      if (r.premium && !r.claimed) {
        t = false;
      }
    }
    this._complete = e;
    this._premiumComplete = !this._hasPremiumConfig || (e && t);
  }
  getTaskById(e) {
    for (let t of this._tasks) if (t.id === e) return t;
    return null;
  }
  getPrizeById(e) {
    for (let t of this._prizes) if (t.id === e) return t;
    return null;
  }
  get completedTaskCount() {
    let e = 0;
    for (let t of this._tasks)
      if (t.isComplete) {
        e++;
      }
    return e;
  }
  get totalTaskCount() {
    return this._tasks.length;
  }
  get claimedPrizeCount() {
    let e = 0;
    for (let t of this._prizes)
      if (t.claimed) {
        e++;
      }
    return e;
  }
  get totalPrizeCount() {
    return this._prizes.length;
  }
  get hasPremiumPrizes() {
    for (let e of this._prizes) if (e.premium) return true;
    return false;
  }
  get hasPremiumTasks() {
    for (let e of this._tasks) if (e.premium) return true;
    return false;
  }
  get hasPremiumLevels() {
    for (let e of this._tasks) if (e.hasPremiumLevels) return true;
    return false;
  }
  get id() {
    return this._id;
  }
  get theme() {
    return this._theme;
  }
  get points() {
    return this._points;
  }
  get hasPremiumConfig() {
    return this._hasPremiumConfig;
  }
  get taskPointsBoost() {
    return this._taskPointsBoost;
  }
  get instantPoints() {
    return this._instantPoints;
  }
  get costDiamonds() {
    return this._costDiamonds;
  }
  get costCredits() {
    return this._costCredits;
  }
  get premium() {
    return this._premium;
  }
  get complete() {
    return this._complete;
  }
  get premiumComplete() {
    return this._premiumComplete;
  }
  get tasks() {
    return this._tasks;
  }
  get prizes() {
    return this._prizes;
  }
};

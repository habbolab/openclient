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
    for (let taskData of rewardTrackData.tasks) this._tasks.push(new RewardTrackTask(this, taskData));
    this._prizes = [];
    for (let prizeData of rewardTrackData.prizes) this._prizes.push(new RewardTrackPrize(prizeData));
    this.refreshDerivedState();
  }
  updateProgress(taskId, progressCount, points) {
    this._points = points;
    let taskById = this.getTaskById(taskId);
    if (taskById !== null) {
      taskById.progressCount = progressCount;
    }
    this.refreshDerivedState();
    return taskById;
  }
  markPrizeClaimed(prizeId) {
    let prizeById = this.getPrizeById(prizeId);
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
    for (let prize of this._prizes) prize.refreshAvailability(this);
    let freePrizesClaimed = true;
    let premiumPrizesClaimed = true;
    for (let prize of this._prizes) {
      if (!prize.premium && !prize.claimed) {
        freePrizesClaimed = false;
      }
      if (prize.premium && !prize.claimed) {
        premiumPrizesClaimed = false;
      }
    }
    this._complete = freePrizesClaimed;
    this._premiumComplete = !this._hasPremiumConfig || (freePrizesClaimed && premiumPrizesClaimed);
  }
  getTaskById(taskId) {
    for (let task of this._tasks) if (task.id === taskId) return task;
    return null;
  }
  getPrizeById(prizeId) {
    for (let prize of this._prizes) if (prize.id === prizeId) return prize;
    return null;
  }
  get completedTaskCount() {
    let count = 0;
    for (let task of this._tasks)
      if (task.isComplete) {
        count++;
      }
    return count;
  }
  get totalTaskCount() {
    return this._tasks.length;
  }
  get claimedPrizeCount() {
    let count = 0;
    for (let prize of this._prizes)
      if (prize.claimed) {
        count++;
      }
    return count;
  }
  get totalPrizeCount() {
    return this._prizes.length;
  }
  get hasPremiumPrizes() {
    for (let prize of this._prizes) if (prize.premium) return true;
    return false;
  }
  get hasPremiumTasks() {
    for (let task of this._tasks) if (task.premium) return true;
    return false;
  }
  get hasPremiumLevels() {
    for (let task of this._tasks) if (task.hasPremiumLevels) return true;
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

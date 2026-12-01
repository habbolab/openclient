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
  constructor(e) {
    this._id = e.id;
    this._theme = e.theme;
    this._points = e.points;
    this._hasPremiumConfig = e.hasPremiumConfig;
    this._taskPointsBoost = e.taskPointsBoost;
    this._instantPoints = e.instantPoints;
    this._costDiamonds = e.costDiamonds;
    this._costCredits = e.costCredits;
    this._premium = e.premium;
    this._complete = e.complete;
    this._premiumComplete = e.premiumComplete;
    this._tasks = [];
    for (let t of e.tasks) this._tasks.push(new RewardTrackTask(this, t));
    this._prizes = [];
    for (let t of e.prizes) this._prizes.push(new RewardTrackPrize(t));
    this.refreshDerivedState();
  }
  updateProgress(e, t, r) {
    this._points = r;
    let a = this.getTaskById(e);
    if (a !== null) {
      a.progressCount = t;
    }
    this.refreshDerivedState();
    return a;
  }
  markPrizeClaimed(e) {
    let t = this.getPrizeById(e);
    if (t !== null) {
      t.claimed = true;
    }
    this.refreshDerivedState();
    return t;
  }
  markPremiumPurchased(e) {
    this._premium = true;
    this._points = e;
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

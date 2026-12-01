var RewardTrackData = class {
  static {
    __name(this, "RewardTrackData");
  }
  _id;
  _theme;
  _points;
  _hasPremiumConfig;
  _taskPointsBoost = NaN;
  _instantPoints = 0;
  _costDiamonds = 0;
  _costCredits = 0;
  _premium;
  _complete;
  _premiumComplete;
  _tasks;
  _prizes;
  constructor(e) {
    this._id = e.readString();
    this._theme = e.readString();
    this._points = e.readInteger();
    this._hasPremiumConfig = e.readBoolean();
    if (this._hasPremiumConfig) {
      this._taskPointsBoost = e.readDouble();
      this._instantPoints = e.readInteger();
      this._costDiamonds = e.readInteger();
      this._costCredits = e.readInteger();
    }
    this._premium = e.readBoolean();
    this._complete = e.readBoolean();
    this._premiumComplete = e.readBoolean();
    this._tasks = [];
    let t = e.readInteger();
    for (let a = 0; a < t; a++) this._tasks.push(new RewardTrackTaskData(e));
    this._prizes = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a++) this._prizes.push(new RewardTrackPrizeData(e));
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

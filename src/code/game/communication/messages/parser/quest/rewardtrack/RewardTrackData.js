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
  constructor(wrapper) {
    this._id = wrapper.readString();
    this._theme = wrapper.readString();
    this._points = wrapper.readInteger();
    this._hasPremiumConfig = wrapper.readBoolean();
    if (this._hasPremiumConfig) {
      this._taskPointsBoost = wrapper.readDouble();
      this._instantPoints = wrapper.readInteger();
      this._costDiamonds = wrapper.readInteger();
      this._costCredits = wrapper.readInteger();
    }
    this._premium = wrapper.readBoolean();
    this._complete = wrapper.readBoolean();
    this._premiumComplete = wrapper.readBoolean();
    this._tasks = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._tasks.push(new RewardTrackTaskData(wrapper));
    this._prizes = [];
    let prizeCount = wrapper.readInteger();
    for (let i = 0; i < prizeCount; i++) this._prizes.push(new RewardTrackPrizeData(wrapper));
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

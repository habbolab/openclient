var AchievementResolutionProgressMessageParser = class {
  static {
    __name(this, "AchievementResolutionProgressMessageParser");
  }
  _stuffId = -1;
  _achievementId = 0;
  _requiredLevelBadgeCode = "";
  _userProgress = 0;
  _totalProgress = 0;
  _endTime = 0;
  flush() {
    this._stuffId = -1;
    this._achievementId = 0;
    this._requiredLevelBadgeCode = "";
    this._userProgress = 0;
    this._totalProgress = 0;
    this._endTime = 0;
    return true;
  }
  parse(wrapper) {
    this._stuffId = wrapper.readInteger();
    this._achievementId = wrapper.readInteger();
    this._requiredLevelBadgeCode = wrapper.readString();
    this._userProgress = wrapper.readInteger();
    this._totalProgress = wrapper.readInteger();
    this._endTime = wrapper.readInteger();
    return true;
  }
  get stuffId() {
    return this._stuffId;
  }
  get achievementId() {
    return this._achievementId;
  }
  get requiredLevelBadgeCode() {
    return this._requiredLevelBadgeCode;
  }
  get userProgress() {
    return this._userProgress;
  }
  get totalProgress() {
    return this._totalProgress;
  }
  get endTime() {
    return this._endTime;
  }
};

var AchievementResolutionData = class AchievementResolutionData {
  static {
    __name(this, "AchievementResolutionData");
  }
  static STATE_SELECTABLE = 0;
  _achievementId;
  _level;
  _badgeId;
  _requiredLevel;
  _state;
  constructor(e) {
    this._achievementId = e.readInteger();
    this._level = e.readInteger();
    this._badgeId = e.readString();
    this._requiredLevel = e.readInteger();
    this._state = e.readInteger();
  }
  dispose() {
    this._achievementId = 0;
    this._level = 0;
    this._badgeId = "";
    this._requiredLevel = 0;
  }
  get achievementId() {
    return this._achievementId;
  }
  get level() {
    return this._level;
  }
  get badgeId() {
    return this._badgeId;
  }
  get requiredLevel() {
    return this._requiredLevel;
  }
  get enabled() {
    return this._state === AchievementResolutionData.STATE_SELECTABLE;
  }
  get state() {
    return this._state;
  }
};

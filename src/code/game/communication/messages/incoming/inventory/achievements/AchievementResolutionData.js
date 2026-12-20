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
  constructor(wrapper) {
    this._achievementId = wrapper.readInteger();
    this._level = wrapper.readInteger();
    this._badgeId = wrapper.readString();
    this._requiredLevel = wrapper.readInteger();
    this._state = wrapper.readInteger();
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

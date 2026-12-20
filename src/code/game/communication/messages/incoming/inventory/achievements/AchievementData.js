var AchievementData = class {
  static {
    __name(this, "AchievementData");
  }
  static DISPLAY_METHOD_NEVER_SHOW_PROGRESS = 1;
  static DISPLAY_METHOD_OBSOLETE = -1;
  static DISPLAY_METHOD_SHOW_LEVEL_PROGRESS = 0;
  static DISPLAY_METHOD_SHOW_TOTAL_PROGRESS = 2;
  _achievementId;
  _level;
  _badgeId;
  _scoreAtStartOfLevel;
  _scoreLimit;
  _levelRewardPoints;
  _levelRewardPointType;
  _currentPoints;
  _finalLevel;
  _category;
  _subCategory;
  _levelCount;
  _displayMethod;
  _state;
  _code;
  constructor(wrapper) {
    this._achievementId = wrapper.readInteger();
    this._level = wrapper.readInteger();
    this._badgeId = wrapper.readString();
    this._scoreAtStartOfLevel = wrapper.readInteger();
    this._scoreLimit = Math.max(1, wrapper.readInteger());
    this._levelRewardPoints = wrapper.readInteger();
    this._levelRewardPointType = wrapper.readInteger();
    this._currentPoints = wrapper.readInteger();
    this._finalLevel = wrapper.readBoolean();
    this._category = wrapper.readString();
    this._subCategory = wrapper.readString();
    this._levelCount = wrapper.readInteger();
    this._displayMethod = wrapper.readInteger();
    this._state = wrapper.readShort();
    let code = this._badgeId;
    if (code.indexOf("ACH_") === 0) {
      code = code.substring(4);
    }
    let digits = "0123456789";
    for (; code.length > 0 && digits.indexOf(code.charAt(code.length - 1)) !== -1;)
      code = code.substring(0, code.length - 1);
    this._code = code;
  }
  get achievementId() {
    return this._achievementId;
  }
  get badgeId() {
    return this._badgeId;
  }
  get level() {
    return this._level;
  }
  get scoreAtStartOfLevel() {
    return this._scoreAtStartOfLevel;
  }
  get scoreLimit() {
    return this._scoreLimit - this._scoreAtStartOfLevel;
  }
  get levelRewardPoints() {
    return this._levelRewardPoints;
  }
  get levelRewardPointType() {
    return this._levelRewardPointType;
  }
  get currentPoints() {
    return this._currentPoints - this._scoreAtStartOfLevel;
  }
  get finalLevel() {
    return this._finalLevel;
  }
  get category() {
    return this._category;
  }
  set category(category) {
    this._category = category;
  }
  get subCategory() {
    return this._subCategory;
  }
  get levelCount() {
    return this._levelCount;
  }
  get state() {
    return this._state;
  }
  get code() {
    return this._code;
  }
  get firstLevelAchieved() {
    return this._level > 1 || this._finalLevel;
  }
  get displayMethod() {
    return this._displayMethod;
  }
  setMaxProgress() {
    this._currentPoints = this._scoreLimit;
  }
};

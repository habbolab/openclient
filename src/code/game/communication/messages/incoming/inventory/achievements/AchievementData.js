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
  constructor(e) {
    this._achievementId = e.readInteger();
    this._level = e.readInteger();
    this._badgeId = e.readString();
    this._scoreAtStartOfLevel = e.readInteger();
    this._scoreLimit = Math.max(1, e.readInteger());
    this._levelRewardPoints = e.readInteger();
    this._levelRewardPointType = e.readInteger();
    this._currentPoints = e.readInteger();
    this._finalLevel = e.readBoolean();
    this._category = e.readString();
    this._subCategory = e.readString();
    this._levelCount = e.readInteger();
    this._displayMethod = e.readInteger();
    this._state = e.readShort();
    let t = this._badgeId;
    if (t.indexOf("ACH_") === 0) {
      t = t.substring(4);
    }
    let r = "0123456789";
    for (; t.length > 0 && r.indexOf(t.charAt(t.length - 1)) !== -1;) t = t.substring(0, t.length - 1);
    this._code = t;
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
  set category(e) {
    this._category = e;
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

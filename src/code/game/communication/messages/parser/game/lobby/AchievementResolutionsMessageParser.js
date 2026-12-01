var AchievementResolutionsMessageParser = class {
  static {
    __name(this, "AchievementResolutionsMessageParser");
  }
  _stuffId = -1;
  _achievements = [];
  _endTime = -1;
  flush() {
    this._stuffId = -1;
    for (let e of this._achievements) e.dispose();
    this._achievements = [];
    this._endTime = -1;
    return true;
  }
  parse(e) {
    this._stuffId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._achievements.push(new AchievementResolutionData(e));
    this._endTime = e.readInteger();
    return true;
  }
  get stuffId() {
    return this._stuffId;
  }
  get achievements() {
    return this._achievements;
  }
  get endTime() {
    return this._endTime;
  }
};

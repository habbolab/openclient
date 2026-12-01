var AchievementsMessageParser = class {
  static {
    __name(this, "AchievementsMessageParser");
  }
  _achievements = [];
  _defaultCategory = "";
  flush() {
    this._achievements = [];
    return true;
  }
  parse(e) {
    this._achievements = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._achievements.push(new AchievementData(e));
    this._defaultCategory = e.readString();
    return true;
  }
  get achievements() {
    return this._achievements;
  }
  get defaultCategory() {
    return this._defaultCategory;
  }
};

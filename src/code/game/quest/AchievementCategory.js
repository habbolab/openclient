var AchievementCategory = class {
  constructor(e) {
    this._code = e;
  }
  static {
    __name(this, "AchievementCategory");
  }
  _achievements = [];
  add(e) {
    this._achievements.push(e);
  }
  update(e) {
    for (let t = 0; t < this._achievements.length; t++)
      if (this._achievements[t]?.achievementId === e.achievementId) {
        this._achievements[t] = e;
      }
  }
  getProgress() {
    let e = 0;
    for (let t of this._achievements) e += t.finalLevel ? t.level : t.level - 1;
    return e;
  }
  getMaxProgress() {
    let e = 0;
    for (let t of this._achievements) e += t.levelCount;
    return e;
  }
  get code() {
    return this._code;
  }
  get achievements() {
    return this._achievements;
  }
  visibleInList() {
    return (
      this._code !== AchievementCategories.ACHIEVEMENT_CATEGORY_NEW &&
      this._code !== AchievementCategories.ACHIEVEMENT_CATEGORY_WIRED_GAMES
    );
  }
};

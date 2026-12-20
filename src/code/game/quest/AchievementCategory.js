var AchievementCategory = class {
  constructor(code) {
    this._code = code;
  }
  static {
    __name(this, "AchievementCategory");
  }
  _achievements = [];
  add(achievementData) {
    this._achievements.push(achievementData);
  }
  update(achievementData) {
    for (let i = 0; i < this._achievements.length; i++)
      if (this._achievements[i]?.achievementId === achievementData.achievementId) {
        this._achievements[i] = achievementData;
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

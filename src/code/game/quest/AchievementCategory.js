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
    let total = 0;
    for (let achievementData of this._achievements)
      total += achievementData.finalLevel ? achievementData.level : achievementData.level - 1;
    return total;
  }
  getMaxProgress() {
    let total = 0;
    for (let achievementData of this._achievements) total += achievementData.levelCount;
    return total;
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

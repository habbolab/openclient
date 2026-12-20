var AchievementCategories = class AchievementCategories {
  constructor(achievementDataList, questEngine) {
    this._questEngine = questEngine;
    let miscCategory = null;
    let achievementCategory = new AchievementCategory(AchievementCategories.ACHIEVEMENT_CATEGORY_ARCHIVED);
    this._categoriesByCode.set(AchievementCategories.ACHIEVEMENT_CATEGORY_ARCHIVED, achievementCategory);
    let achievementCategory2 = new AchievementCategory(AchievementCategories.ACHIEVEMENT_CATEGORY_WIRED_GAMES);
    this._categoriesByCode.set(AchievementCategories.ACHIEVEMENT_CATEGORY_WIRED_GAMES, achievementCategory2);
    let newAchievements = [];
    let newAchievementCodes = this.getNewAchievementCodes();
    for (let achievementData of achievementDataList) {
      if (
        achievementData.category === "" ||
        (achievementData.state === AchievementCategories.ACHIEVEMENT_CONTROL_BY_WIRED &&
          achievementData.category !== AchievementCategories.ACHIEVEMENT_CATEGORY_WIRED_GAMES)
      )
        continue;
      let f =
        achievementData.state === AchievementCategories.ACHIEVEMENT_ARCHIVED
          ? (this._categoriesByCode.get(AchievementCategories.ACHIEVEMENT_CATEGORY_ARCHIVED) ?? null)
          : (this._categoriesByCode.get(achievementData.category) ?? null);
      if (f == null) {
        f = new AchievementCategory(achievementData.category);
        this._categoriesByCode.set(achievementData.category, f);
        if (achievementData.category !== "misc") {
          this._categoryList.push(f);
        } else {
          miscCategory = f;
        }
      }
      f.add(achievementData);
      if (this.achievementIsNew(newAchievementCodes, achievementData)) {
        newAchievements.push(achievementData);
      }
    }
    if (miscCategory != null) {
      this._categoryList.push(miscCategory);
    }
    this._categoryList.push(achievementCategory);
    this._categoryList.push(achievementCategory2);
    if (newAchievements.length > 0) {
      let achievementCategory = new AchievementCategory(AchievementCategories.ACHIEVEMENT_CATEGORY_NEW);
      this._categoriesByCode.set(AchievementCategories.ACHIEVEMENT_CATEGORY_NEW, achievementCategory);
      this._categoryList.push(achievementCategory);
      for (let f of newAchievements) achievementCategory.add(f);
    }
  }
  static {
    __name(this, "AchievementCategories");
  }
  static ACHIEVEMENT_ARCHIVED = 2;
  static ACHIEVEMENT_CONTROL_BY_WIRED = 4;
  static ACHIEVEMENT_CATEGORY_ARCHIVED = "archive";
  static ACHIEVEMENT_CATEGORY_NEW = "new";
  static ACHIEVEMENT_CATEGORY_WIRED_GAMES = "wired_games";
  _categoriesByCode = new Map();
  _categoryList = [];
  update(achievementData) {
    if (!(achievementData == null || achievementData.category === "")) {
      this._categoriesByCode.get(achievementData.category)?.update(achievementData);
      this._categoriesByCode.get(AchievementCategories.ACHIEVEMENT_CATEGORY_NEW)?.update(achievementData);
    }
  }
  get categoryList() {
    return this._categoryList;
  }
  getMaxProgress() {
    let total = 0;
    for (let category of this._categoryList) total += category.getMaxProgress();
    return total;
  }
  getProgress() {
    let total = 0;
    for (let category of this._categoryList) total += category.getProgress();
    return total;
  }
  getCategoryByCode(code) {
    for (let category of this._categoryList) if (category.code === code) return category;
    return null;
  }
  achievementIsNew(newAchievementCodes, achievementData) {
    return newAchievementCodes.indexOf(achievementData.code) !== -1;
  }
  getNewAchievementCodes() {
    let property = this._questEngine.getProperty("achievements.new");
    return property === "" ? [] : property.split(",");
  }
};

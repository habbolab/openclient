var AchievementCategories = class AchievementCategories {
  constructor(e, questEngine) {
    this._questEngine = questEngine;
    let r = null;
    let achievementCategory = new AchievementCategory(AchievementCategories.ACHIEVEMENT_CATEGORY_ARCHIVED);
    this._categoriesByCode.set(AchievementCategories.ACHIEVEMENT_CATEGORY_ARCHIVED, achievementCategory);
    let achievementCategory2 = new AchievementCategory(AchievementCategories.ACHIEVEMENT_CATEGORY_WIRED_GAMES);
    this._categoriesByCode.set(AchievementCategories.ACHIEVEMENT_CATEGORY_WIRED_GAMES, achievementCategory2);
    let o = [];
    let newAchievementCodes = this.getNewAchievementCodes();
    for (let c of e) {
      if (
        c.category === "" ||
        (c.state === AchievementCategories.ACHIEVEMENT_CONTROL_BY_WIRED &&
          c.category !== AchievementCategories.ACHIEVEMENT_CATEGORY_WIRED_GAMES)
      )
        continue;
      let f =
        c.state === AchievementCategories.ACHIEVEMENT_ARCHIVED
          ? (this._categoriesByCode.get(AchievementCategories.ACHIEVEMENT_CATEGORY_ARCHIVED) ?? null)
          : (this._categoriesByCode.get(c.category) ?? null);
      if (f == null) {
        f = new AchievementCategory(c.category);
        this._categoriesByCode.set(c.category, f);
        if (c.category !== "misc") {
          this._categoryList.push(f);
        } else {
          r = f;
        }
      }
      f.add(c);
      if (this.achievementIsNew(newAchievementCodes, c)) {
        o.push(c);
      }
    }
    if (r != null) {
      this._categoryList.push(r);
    }
    this._categoryList.push(achievementCategory);
    this._categoryList.push(achievementCategory2);
    if (o.length > 0) {
      let achievementCategory = new AchievementCategory(AchievementCategories.ACHIEVEMENT_CATEGORY_NEW);
      this._categoriesByCode.set(AchievementCategories.ACHIEVEMENT_CATEGORY_NEW, achievementCategory);
      this._categoryList.push(achievementCategory);
      for (let f of o) achievementCategory.add(f);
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
    let e = 0;
    for (let t of this._categoryList) e += t.getMaxProgress();
    return e;
  }
  getProgress() {
    let e = 0;
    for (let t of this._categoryList) e += t.getProgress();
    return e;
  }
  getCategoryByCode(e) {
    for (let t of this._categoryList) if (t.code === e) return t;
    return null;
  }
  achievementIsNew(e, achievementData) {
    return e.indexOf(achievementData.code) !== -1;
  }
  getNewAchievementCodes() {
    let property = this._questEngine.getProperty("achievements.new");
    return property === "" ? [] : property.split(",");
  }
};

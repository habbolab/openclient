var AchievementCategories = class AchievementCategories {
  constructor(e, t) {
    this._questEngine = t;
    let r = null;
    let a = new AchievementCategory(AchievementCategories.ACHIEVEMENT_CATEGORY_ARCHIVED);
    this._categoriesByCode.set(AchievementCategories.ACHIEVEMENT_CATEGORY_ARCHIVED, a);
    let s = new AchievementCategory(AchievementCategories.ACHIEVEMENT_CATEGORY_WIRED_GAMES);
    this._categoriesByCode.set(AchievementCategories.ACHIEVEMENT_CATEGORY_WIRED_GAMES, s);
    let o = [];
    let d = this.getNewAchievementCodes();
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
      if (this.achievementIsNew(d, c)) {
        o.push(c);
      }
    }
    if (r != null) {
      this._categoryList.push(r);
    }
    this._categoryList.push(a);
    this._categoryList.push(s);
    if (o.length > 0) {
      let c = new AchievementCategory(AchievementCategories.ACHIEVEMENT_CATEGORY_NEW);
      this._categoriesByCode.set(AchievementCategories.ACHIEVEMENT_CATEGORY_NEW, c);
      this._categoryList.push(c);
      for (let f of o) c.add(f);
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
  update(e) {
    if (!(e == null || e.category === "")) {
      this._categoriesByCode.get(e.category)?.update(e);
      this._categoriesByCode.get(AchievementCategories.ACHIEVEMENT_CATEGORY_NEW)?.update(e);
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
  achievementIsNew(e, t) {
    return e.indexOf(t.code) !== -1;
  }
  getNewAchievementCodes() {
    let e = this._questEngine.getProperty("achievements.new");
    return e === "" ? [] : e.split(",");
  }
};

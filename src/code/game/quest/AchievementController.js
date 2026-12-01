var AchievementController = class AchievementController {
  constructor(e) {
    this._questEngine = e;
  }
  static {
    __name(this, "AchievementController");
  }
  static ACHIEVEMENT_COLUMNS = 6;
  static ACHIEVEMENT_ROWS_MAX = 4;
  static ACHIEVEMENT_ROWS_MIN = 2;
  static ACHIEVEMENTS_OFFSET_Y = 3;
  static CATEGORY_COLUMNS = 3;
  static CATEGORY_ROWS = 3;
  static CATEGORIES_OFFSET_Y = 6;
  static CATEGORY_SPACING_X = 8;
  static CATEGORY_SPACING_Y = 5;
  static HEADER_SIZE = 45;
  static IN_LEVEL_PROGRESS_BAR_LOC = new FlashPoint(115, 93);
  static IN_LEVEL_PROGRESS_BAR_WIDTH = 180;
  static TOTAL_PROGRESS_BAR_LOC = new FlashPoint(72, 1);
  static TOTAL_PROGRESS_BAR_WIDTH = 246;
  static UNSEEN_ACHIEVEMENT_BG_COLOR = 12910463;
  static WINDOW_INITIAL_Y = 20;
  _achievement = null;
  _achievementCont = null;
  _achievementsContainer = null;
  _achievementsHeaderCont = null;
  _badgeRefreshTimeout = null;
  _categories = null;
  _categoriesContainer = null;
  _categoriesFooterCont = null;
  _category = null;
  _levelProgressBar = null;
  _pendingCategorySelect = null;
  _pendingLevel = null;
  _pendingLevelTimeout = null;
  _showOnAchievementsReceived = false;
  _totalProgressBar = null;
  _unseenAchievements = new Map();
  _window = null;
  dispose() {
    this._questEngine = null;
    this._window?.dispose();
    this._window = null;
    this.clearBadgeRefreshTimeout();
    this.clearPendingLevelTimeout();
    this._levelProgressBar?.dispose();
    this._levelProgressBar = null;
    this._totalProgressBar?.dispose();
    this._totalProgressBar = null;
    this._categoriesContainer = null;
    this._achievementsContainer = null;
    this._achievementCont = null;
    this._achievementsHeaderCont = null;
    this._categoriesFooterCont = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  isVisible() {
    return this._window?.visible === true;
  }
  close() {
    this._unseenAchievements.clear();
    this.broadcastUnseenAchievementsCount();
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  onRoomExit() {
    this.close();
  }
  onToolbarClick() {
    if (this.isVisible()) {
      this.close();
    } else {
      this.show();
    }
  }
  ensureAchievementsInitialized() {
    if (this._categories == null) {
      this._questEngine?.send(new GetAchievementsComposer());
    }
  }
  show() {
    if (this._categories == null) {
      this._questEngine?.send(new GetAchievementsComposer());
      this._showOnAchievementsReceived = true;
      return;
    }
    this.refresh();
    if (this._window != null) {
      this._window.visible = true;
      this._window.activate();
    }
  }
  onAchievements(e, t) {
    if (this._categories == null && this._questEngine != null) {
      this._categories = new AchievementCategories(e, this._questEngine);
    }
    if (!this._showOnAchievementsReceived) return;
    this._showOnAchievementsReceived = false;
    this.refresh();
    if (this._window != null) {
      this._window.visible = true;
      this._window.activate();
    }
    let r = this._pendingCategorySelect ?? t;
    let a = this._categories?.getCategoryByCode(r) ?? null;
    if (a != null) {
      this.pickCategory(a);
      this._pendingCategorySelect = null;
    }
  }
  onAchievement(e) {
    if (this._categories == null) return;
    let t = this._achievement?.achievementId === e.achievementId;
    if (!t && !this._unseenAchievements.has(e.achievementId)) {
      this._unseenAchievements.set(e.achievementId, e);
      this.broadcastUnseenAchievementsCount();
    }
    if (t && e.level > (this._achievement?.level ?? 0)) {
      this._achievement?.setMaxProgress();
      this._pendingLevel = e;
      this.clearPendingLevelTimeout();
      this._pendingLevelTimeout = setTimeout(() => this.switchIntoPendingLevel(), 2e3);
    } else {
      this._categories.update(e);
      if (t) {
        this._achievement = e;
      }
    }
    if (this._window?.visible) {
      this.refresh();
    }
  }
  selectCategoryInternalLink(e) {
    let t = this._categories?.getCategoryByCode(e) ?? null;
    if (t != null) {
      this.pickCategory(t);
    } else {
      this._pendingCategorySelect = e;
    }
  }
  onBadgeImageReady(e) {
    if (this._window != null && this._badgeRefreshTimeout == null) {
      this._badgeRefreshTimeout = setTimeout(() => this.onBadgeRefreshTimeout(), 100);
    }
  }
  update(e) {
    this._levelProgressBar?.updateView(e);
    this._totalProgressBar?.updateView(e);
  }
  getAchievementLevel(e, t) {
    let r = this._categories?.getCategoryByCode(e) ?? null;
    if (r == null) return 0;
    for (let a of r.achievements)
      if (a.badgeId.indexOf(t) === 0) return a.finalLevel ? a.level : Math.max(0, a.level - 1);
    return 0;
  }
  broadcastUnseenAchievementsCount() {
    let e = 0;
    for (let t of this._unseenAchievements.values())
      if (!this.isSkippedForUnseenBroadcast(t.badgeId)) {
        e++;
      }
  }
  refresh() {
    this.prepareWindow();
    this.refreshCategoryList();
    this.refreshCategoryListFooter();
    this.refreshAchievementsHeader();
    this.refreshAchievementList();
    this.refreshAchievementDetails();
    if (this._window?.content != null) {
      AchievementController.moveAllChildrenToColumn(this._window.content, 0, 4);
      this._window.height =
        AchievementController.getLowestPoint(this._window.content) + AchievementController.HEADER_SIZE;
    }
  }
  refreshCategoryList() {
    if (this._categoriesContainer == null || this._categories == null) return;
    if (this._category != null) {
      this._categoriesContainer.visible = false;
      return;
    }
    for (this._categoriesContainer.visible = true; this._categoriesContainer.numChildren > 0;)
      this._categoriesContainer.removeChildAt(0)?.dispose();
    let e = 0;
    for (let t of this._categories.categoryList)
      if (t.visibleInList()) {
        this.refreshCategoryEntry(e, t);
        e++;
      }
    for (; e < AchievementController.CATEGORY_COLUMNS * AchievementController.CATEGORY_ROWS; e++)
      this.refreshCategoryEntry(e, null);
    this._categoriesContainer.height = AchievementController.getLowestPoint(this._categoriesContainer);
  }
  refreshCategoryListFooter() {
    if (!(this._categoriesFooterCont == null || this._categories == null)) {
      if (this._category != null) {
        this._categoriesFooterCont.visible = false;
        return;
      }
      this._categoriesFooterCont.visible = true;
      this._totalProgressBar?.refresh(this._categories.getProgress(), this._categories.getMaxProgress(), 0, 0);
    }
  }
  achievementIsVisible(e) {
    if (this._category == null || this._category.code !== AchievementCategories.ACHIEVEMENT_CATEGORY_WIRED_GAMES)
      return true;
    let t = e.code;
    if (t.indexOf("WF_") !== 0) return false;
    t = t.substring(3);
    for (let r of this._questEngine?.getAchievementsInRoom() ?? []) if (r === t) return true;
    return false;
  }
  refreshAchievementList() {
    if (this._window == null || this._achievementsContainer == null || this._category == null) {
      if (this._window?.findChildByName("achievements_list")) {
        this._window.findChildByName("achievements_list").visible = false;
      }
      return;
    }
    let e = this._window.findChildByName("achievements_list");
    if (e == null) return;
    for (e.visible = true; this._achievementsContainer.numChildren > 0;)
      this._achievementsContainer.removeChildAt(0)?.dispose();
    let t = this._category.achievements.filter((d) => this.achievementIsVisible(d));
    let r = 0;
    for (let d of t) {
      this.refreshAchievementEntry(r, d);
      r++;
    }
    let a = AchievementController.ACHIEVEMENT_ROWS_MIN * this.achievementsColumnCount;
    for (; r < a; r++) this.refreshAchievementEntry(r, null);
    this._achievementsContainer.height = AchievementController.getLowestPoint(this._achievementsContainer);
    e.height = this._achievementsContainer.height + 1;
    let s = this._window.findChildByName("achievements_scrollarea");
    let o = this._window.findChildByName("achievements_scrollbar");
    if (s != null) {
      s.height = e.height;
    }
    if (o != null) {
      o.visible = this.achievementsNeedScrolling;
      o.height = e.height;
    }
  }
  refreshAchievementsHeader() {
    if (this._achievementsHeaderCont == null) return;
    if (this._category == null || this._questEngine == null) {
      this._achievementsHeaderCont.visible = false;
      return;
    }
    this._achievementsHeaderCont.visible = true;
    let e = this._achievementsHeaderCont.findChildByName("category_name_txt");
    if (e != null) {
      e.caption = this._questEngine.getAchievementCategoryName(this._category.code);
    }
    this._questEngine.localization.registerParameter(
      "achievements.details.categoryprogress",
      "progress",
      this._category.getProgress().toString(),
    );
    this._questEngine.localization.registerParameter(
      "achievements.details.categoryprogress",
      "limit",
      this._category.getMaxProgress().toString(),
    );
    this._questEngine.setupAchievementCategoryImage(this._achievementsHeaderCont, this._category, false);
  }
  refreshAchievementDetails() {
    if (this._achievementCont == null || this._questEngine == null) return;
    if (this._achievement == null) {
      this._achievementCont.visible = false;
      return;
    }
    this._achievementCont.visible = true;
    let e = this.getAchievedBadgeId(this._achievement);
    let t = this._achievementCont.findChildByName("achievement_name_txt");
    let r = this._achievementCont.findChildByName("achievement_desc_txt");
    if (t != null) {
      t.caption = this._questEngine.localization.getBadgeName(e);
    }
    if (r != null) {
      let a = this._questEngine.localization.getBadgeDesc(e);
      r.caption = a ?? "";
    }
    this._questEngine.localization.registerParameter(
      "achievements.details.level",
      "level",
      (this._achievement.finalLevel ? this._achievement.level : this._achievement.level - 1).toString(),
    );
    this._questEngine.localization.registerParameter(
      "achievements.details.level",
      "limit",
      this._achievement.levelCount.toString(),
    );
    this._questEngine.refreshReward(
      !this._achievement.finalLevel,
      this._achievementCont,
      this._achievement.levelRewardPointType,
      this._achievement.levelRewardPoints,
    );
    this.refreshBadgeImageLarge(this._achievementCont, this._achievement);
    this._levelProgressBar?.refresh(
      this._achievement.currentPoints,
      this._achievement.scoreLimit,
      this._achievement.achievementId * 1e4 + this._achievement.level,
      this._achievement.scoreAtStartOfLevel,
    );
    if (this._levelProgressBar != null) {
      this._levelProgressBar.visible =
        this._achievement.displayMethod !== AchievementData.DISPLAY_METHOD_NEVER_SHOW_PROGRESS &&
        !this._achievement.finalLevel;
    }
  }
  prepareWindow() {
    if (
      this._window != null ||
      this._questEngine == null ||
      ((this._window = this._questEngine.getXmlWindow("Achievements")), this._window == null)
    )
      return;
    let e = this._window.findChildByTag("close");
    let t = this._window.findChildByName("back_button");
    if (e != null) {
      e.procedure = (...r) => this.onWindowClose(r[0], r[1]);
    }
    if (t != null) {
      t.procedure = (...r) => this.onBack(r[0], r[1]);
    }
    this._window.center();
    this._window.y = AchievementController.WINDOW_INITIAL_Y;
    this._categoriesContainer = this._window.findChildByName("categories_cont");
    this._achievementsHeaderCont = this._window.findChildByName("achievements_header_cont");
    this._achievementsContainer = this._window.findChildByName("achievements_cont");
    this._achievementCont = this._window.findChildByName("achievement_cont");
    this._categoriesFooterCont = this._window.findChildByName("categories_footer_cont");
    if (this._achievementCont != null) {
      this._levelProgressBar = new ProgressBar(
        this._questEngine,
        this._achievementCont,
        AchievementController.IN_LEVEL_PROGRESS_BAR_WIDTH,
        "achievements.details.progress",
        true,
        AchievementController.IN_LEVEL_PROGRESS_BAR_LOC,
      );
    }
    if (this._categoriesFooterCont != null) {
      this._totalProgressBar = new ProgressBar(
        this._questEngine,
        this._categoriesFooterCont,
        AchievementController.TOTAL_PROGRESS_BAR_WIDTH,
        "achievements.categories.totalprogress",
        true,
        AchievementController.TOTAL_PROGRESS_BAR_LOC,
      );
    }
  }
  refreshCategoryEntry(e, t) {
    if (this._categoriesContainer == null || this._questEngine == null) return;
    let r = this._questEngine.getXmlWindow("AchievementCategory");
    if (r == null) return;
    r.name = e.toString();
    r.x = (r.width + AchievementController.CATEGORY_SPACING_X) * (e % AchievementController.CATEGORY_COLUMNS);
    r.y =
      (r.height + AchievementController.CATEGORY_SPACING_Y) * Math.floor(e / AchievementController.CATEGORY_COLUMNS) +
      AchievementController.CATEGORIES_OFFSET_Y;
    let a = r.findChildByName("category_region");
    if (a != null) {
      a.id = e;
      a.procedure = (...u) => this.onSelectCategory(u[0], u[1]);
      a.visible = t != null;
    }
    let s = r.findChildByName("category_bg_inact");
    let o = r.findChildByName("category_bg_act");
    let d = r.findChildByName("category_bg_act_hover");
    let c = r.findChildByName("header_txt");
    let f = r.findChildByName("completion_txt");
    let l = r.findChildByName("category_pic_bitmap");
    let b = r.findChildByName("unseen_count_border");
    let _ = r.findChildByName("unseen_count");
    if (s != null) {
      s.visible = t == null;
    }
    if (o != null) {
      o.visible = t != null;
    }
    if (d != null) {
      d.visible = false;
    }
    if (c != null) {
      c.visible = t != null;
    }
    if (f != null) {
      f.visible = t != null;
    }
    if (l != null) {
      l.visible = t != null;
    }
    if (b != null) {
      b.visible = false;
    }
    if (t != null) {
      if (c != null) {
        c.caption = this._questEngine.getAchievementCategoryName(t.code);
      }
      if (f != null) {
        f.caption = `${t.getProgress()}/${t.getMaxProgress()}`;
      }
      this._questEngine.setupAchievementCategoryImage(r, t, true);
      let u = this.getCategoryUnseenCount(t.code);
      if (u > 0) {
        if (b != null) {
          b.visible = true;
        }
        if (_ != null) {
          _.caption = u.toString();
        }
      }
    }
    this._categoriesContainer.addChild(r);
  }
  refreshAchievementEntry(e, t) {
    if (this._achievementsContainer == null || this._questEngine == null) return;
    let r = this._questEngine.getXmlWindow("Achievement");
    if (r == null) return;
    let a = Math.floor(e / this.achievementsColumnCount);
    r.x = (r.width + (this.achievementsNeedScrolling ? 5 : 0)) * (e % this.achievementsColumnCount);
    r.y = r.height * a + AchievementController.ACHIEVEMENTS_OFFSET_Y;
    let s = r.findChildByName("bg_region");
    let o = r.findChildByName("bg_unselected_bitmap");
    let d = r.findChildByName("bg_selected_bitmap");
    if (s != null) {
      s.id = e;
      s.visible = t != null;
      s.procedure = (...c) => this.onSelectAchievement(c[0], c[1]);
    }
    this.refreshBadgeImage(r, t);
    if (o != null) {
      o.color =
        t != null && this._unseenAchievements.has(t.achievementId)
          ? AchievementController.UNSEEN_ACHIEVEMENT_BG_COLOR
          : 16777215;
      o.visible = t == null || t !== this._achievement;
    }
    if (d != null) {
      d.visible = t != null && t === this._achievement;
    }
    this._achievementsContainer.addChild(r);
  }
  onWindowClose(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }
  onSelectCategory(e, t) {
    let r = t.id;
    if (e.type === WindowMouseEvent.CLICK) {
      let s = (this._categories?.categoryList.filter((o) => o.visibleInList()) ?? [])[r] ?? null;
      if (s != null) {
        this.pickCategory(s);
      }
    } else if (e.type === WindowMouseEvent.OUT) {
      this.refreshMouseOver(-999);
    } else {
      if (e.type === WindowMouseEvent.OVER) {
        this.refreshMouseOver(r);
      }
    }
  }
  pickCategory(e) {
    this._category = e;
    this._achievement = this._category.achievements[0] ?? null;
    this.refresh();
    this._questEngine?.send(new EventLogMessageComposer("Achievements", this._category.code, "Category selected"));
  }
  refreshMouseOver(e) {
    if (this._categoriesContainer != null)
      for (let t = 0; t < this._categoriesContainer.numChildren; t++) {
        let r = t === e;
        let a = this._categoriesContainer.getChildAt(t);
        if (a == null) continue;
        let s = a.findChildByName("category_bg_act");
        let o = a.findChildByName("category_bg_act_hover");
        let d = a.findChildByName("hover_container");
        if (s != null) {
          s.visible = !r;
        }
        if (o != null) {
          o.visible = r;
        }
        if (d != null) {
          d.x = r ? 0 : 1;
          d.y = r ? 0 : 1;
        }
      }
  }
  onSelectAchievement(e, t) {
    if (e.type !== WindowMouseEvent.CLICK || this._category == null) return;
    let r = this._category.achievements.filter((a) => this.achievementIsVisible(a));
    this._achievement = r[t.id] ?? null;
    this.refresh();
    if (this._achievement != null) {
      this._questEngine?.send(
        new EventLogMessageComposer("Achievements", this._achievement.achievementId.toString(), "Achievement selected"),
      );
    }
  }
  onBack(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      if (this._category != null) {
        for (let [r, a] of [...this._unseenAchievements.entries()])
          if (a.category === this._category.code) {
            this._unseenAchievements.delete(r);
          }
        this.broadcastUnseenAchievementsCount();
      }
      this._category = null;
      this._achievement = null;
      this.refresh();
    }
  }
  static moveAllChildrenToColumn(e, t, r) {
    for (let a = 0; a < e.numChildren; a++) {
      let s = e.getChildAt(a);
      if (s != null && s.visible && s.height > 0) {
        s.y = t;
        t += s.height + r;
      }
    }
  }
  static getLowestPoint(e) {
    let t = 0;
    for (let r = 0; r < e.numChildren; r++) {
      let a = e.getChildAt(r);
      if (a?.visible) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  refreshBadgeImage(e, t) {
    let r = e.findChildByName("achievement_pic_bitmap");
    let a = r?.widget;
    let o = r?.rootWindow?.findChildByName("bitmap");
    if (r != null) {
      if (t == null) {
        r.visible = false;
        return;
      }
      if (o != null) {
        o.assetUri = "common_loading_icon";
      }
      if (a != null) {
        a.badgeId = this.getAchievedBadgeId(t);
        a.greyscale = !t.firstLevelAchieved;
      }
      r.visible = true;
    }
  }
  refreshBadgeImageLarge(e, t) {
    let r = e.findChildByName("achievement_pic_bitmap");
    let a = r?.widget;
    let o = r?.rootWindow?.findChildByName("bitmap");
    if (r != null) {
      if (o != null) {
        o.assetUri = "common_loading_icon";
      }
      if (a != null) {
        a.badgeId = this.getAchievedBadgeId(t);
        a.greyscale = !t.firstLevelAchieved;
      }
      r.visible = true;
    }
  }
  onBadgeRefreshTimeout() {
    this.clearBadgeRefreshTimeout();
    this.refresh();
  }
  switchIntoPendingLevel() {
    if (!(this._pendingLevel == null || this._categories == null)) {
      this._achievement = this._pendingLevel;
      this._categories.update(this._pendingLevel);
      this._pendingLevel = null;
      this.clearPendingLevelTimeout();
      this.refresh();
    }
  }
  getAchievedBadgeId(e) {
    return e.levelCount === 1 || e.finalLevel
      ? e.badgeId
      : (this._questEngine?.getPreviousLevelBadgeId(e.badgeId) ?? e.badgeId);
  }
  get achievementsColumnCount() {
    return this.achievementsNeedScrolling
      ? AchievementController.ACHIEVEMENT_COLUMNS - 1
      : AchievementController.ACHIEVEMENT_COLUMNS;
  }
  get achievementsNeedScrolling() {
    return (
      (this._category?.achievements.length ?? 0) >
      AchievementController.ACHIEVEMENT_ROWS_MAX * AchievementController.ACHIEVEMENT_COLUMNS
    );
  }
  isSkippedForUnseenBroadcast(e) {
    let t = this._questEngine?.getProperty("toolbar.unseen_notification.skipped_badge_ids").split(",") ?? [];
    for (let r of t) if (r !== "" && e.indexOf(r) !== -1) return true;
    return false;
  }
  getCategoryUnseenCount(e) {
    let t = 0;
    for (let r of this._unseenAchievements.values())
      if (r.category === e) {
        t++;
      }
    return t;
  }
  clearBadgeRefreshTimeout() {
    if (this._badgeRefreshTimeout != null) {
      clearTimeout(this._badgeRefreshTimeout);
      this._badgeRefreshTimeout = null;
    }
  }
  clearPendingLevelTimeout() {
    if (this._pendingLevelTimeout != null) {
      clearTimeout(this._pendingLevelTimeout);
      this._pendingLevelTimeout = null;
    }
  }
};

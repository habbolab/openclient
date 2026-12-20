var AchievementController = class AchievementController {
  constructor(questEngine) {
    this._questEngine = questEngine;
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
    let pendingCategorySelect = this._pendingCategorySelect ?? t;
    let categoryByCode = this._categories?.getCategoryByCode(pendingCategorySelect) ?? null;
    if (categoryByCode != null) {
      this.pickCategory(categoryByCode);
      this._pendingCategorySelect = null;
    }
  }
  onAchievement(achievementData) {
    if (this._categories == null) return;
    let t = this._achievement?.achievementId === achievementData.achievementId;
    if (!t && !this._unseenAchievements.has(achievementData.achievementId)) {
      this._unseenAchievements.set(achievementData.achievementId, achievementData);
      this.broadcastUnseenAchievementsCount();
    }
    if (t && achievementData.level > (this._achievement?.level ?? 0)) {
      this._achievement?.setMaxProgress();
      this._pendingLevel = achievementData;
      this.clearPendingLevelTimeout();
      this._pendingLevelTimeout = setTimeout(() => this.switchIntoPendingLevel(), 2e3);
    } else {
      this._categories.update(achievementData);
      if (t) {
        this._achievement = achievementData;
      }
    }
    if (this._window?.visible) {
      this.refresh();
    }
  }
  selectCategoryInternalLink(pendingCategorySelect) {
    let categoryByCode = this._categories?.getCategoryByCode(pendingCategorySelect) ?? null;
    if (categoryByCode != null) {
      this.pickCategory(categoryByCode);
    } else {
      this._pendingCategorySelect = pendingCategorySelect;
    }
  }
  onBadgeImageReady(badgeImageReadyEvent) {
    if (this._window != null && this._badgeRefreshTimeout == null) {
      this._badgeRefreshTimeout = setTimeout(() => this.onBadgeRefreshTimeout(), 100);
    }
  }
  update(e) {
    this._levelProgressBar?.updateView(e);
    this._totalProgressBar?.updateView(e);
  }
  getAchievementLevel(e, t) {
    let categoryByCode = this._categories?.getCategoryByCode(e) ?? null;
    if (categoryByCode == null) return 0;
    for (let a of categoryByCode.achievements)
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
  achievementIsVisible(achievementData) {
    if (this._category == null || this._category.code !== AchievementCategories.ACHIEVEMENT_CATEGORY_WIRED_GAMES)
      return true;
    let t = achievementData.code;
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
    let childByName = this._window.findChildByName("achievements_list");
    if (childByName == null) return;
    for (childByName.visible = true; this._achievementsContainer.numChildren > 0;)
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
    childByName.height = this._achievementsContainer.height + 1;
    let childByName2 = this._window.findChildByName("achievements_scrollarea");
    let childByName3 = this._window.findChildByName("achievements_scrollbar");
    if (childByName2 != null) {
      childByName2.height = childByName.height;
    }
    if (childByName3 != null) {
      childByName3.visible = this.achievementsNeedScrolling;
      childByName3.height = childByName.height;
    }
  }
  refreshAchievementsHeader() {
    if (this._achievementsHeaderCont == null) return;
    if (this._category == null || this._questEngine == null) {
      this._achievementsHeaderCont.visible = false;
      return;
    }
    this._achievementsHeaderCont.visible = true;
    let childByName = this._achievementsHeaderCont.findChildByName("category_name_txt");
    if (childByName != null) {
      childByName.caption = this._questEngine.getAchievementCategoryName(this._category.code);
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
    let achievedBadgeId = this.getAchievedBadgeId(this._achievement);
    let childByName = this._achievementCont.findChildByName("achievement_name_txt");
    let childByName2 = this._achievementCont.findChildByName("achievement_desc_txt");
    if (childByName != null) {
      childByName.caption = this._questEngine.localization.getBadgeName(achievedBadgeId);
    }
    if (childByName2 != null) {
      let badgeDesc = this._questEngine.localization.getBadgeDesc(achievedBadgeId);
      childByName2.caption = badgeDesc ?? "";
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
    let childByTag = this._window.findChildByTag("close");
    let childByName = this._window.findChildByName("back_button");
    if (childByTag != null) {
      childByTag.procedure = (...r) => this.onWindowClose(r[0], r[1]);
    }
    if (childByName != null) {
      childByName.procedure = (...r) => this.onBack(r[0], r[1]);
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
  refreshCategoryEntry(e, achievementCategory) {
    if (this._categoriesContainer == null || this._questEngine == null) return;
    let xmlWindow = this._questEngine.getXmlWindow("AchievementCategory");
    if (xmlWindow == null) return;
    xmlWindow.name = e.toString();
    xmlWindow.x =
      (xmlWindow.width + AchievementController.CATEGORY_SPACING_X) * (e % AchievementController.CATEGORY_COLUMNS);
    xmlWindow.y =
      (xmlWindow.height + AchievementController.CATEGORY_SPACING_Y) *
        Math.floor(e / AchievementController.CATEGORY_COLUMNS) +
      AchievementController.CATEGORIES_OFFSET_Y;
    let childByName = xmlWindow.findChildByName("category_region");
    if (childByName != null) {
      childByName.id = e;
      childByName.procedure = (...u) => this.onSelectCategory(u[0], u[1]);
      childByName.visible = achievementCategory != null;
    }
    let childByName2 = xmlWindow.findChildByName("category_bg_inact");
    let childByName3 = xmlWindow.findChildByName("category_bg_act");
    let d = xmlWindow.findChildByName("category_bg_act_hover");
    let c = xmlWindow.findChildByName("header_txt");
    let f = xmlWindow.findChildByName("completion_txt");
    let l = xmlWindow.findChildByName("category_pic_bitmap");
    let b = xmlWindow.findChildByName("unseen_count_border");
    let _ = xmlWindow.findChildByName("unseen_count");
    if (childByName2 != null) {
      childByName2.visible = achievementCategory == null;
    }
    if (childByName3 != null) {
      childByName3.visible = achievementCategory != null;
    }
    if (d != null) {
      d.visible = false;
    }
    if (c != null) {
      c.visible = achievementCategory != null;
    }
    if (f != null) {
      f.visible = achievementCategory != null;
    }
    if (l != null) {
      l.visible = achievementCategory != null;
    }
    if (b != null) {
      b.visible = false;
    }
    if (achievementCategory != null) {
      if (c != null) {
        c.caption = this._questEngine.getAchievementCategoryName(achievementCategory.code);
      }
      if (f != null) {
        f.caption = `${achievementCategory.getProgress()}/${achievementCategory.getMaxProgress()}`;
      }
      this._questEngine.setupAchievementCategoryImage(xmlWindow, achievementCategory, true);
      let categoryUnseenCount = this.getCategoryUnseenCount(achievementCategory.code);
      if (categoryUnseenCount > 0) {
        if (b != null) {
          b.visible = true;
        }
        if (_ != null) {
          _.caption = categoryUnseenCount.toString();
        }
      }
    }
    this._categoriesContainer.addChild(xmlWindow);
  }
  refreshAchievementEntry(e, achievementData) {
    if (this._achievementsContainer == null || this._questEngine == null) return;
    let xmlWindow = this._questEngine.getXmlWindow("Achievement");
    if (xmlWindow == null) return;
    let a = Math.floor(e / this.achievementsColumnCount);
    xmlWindow.x = (xmlWindow.width + (this.achievementsNeedScrolling ? 5 : 0)) * (e % this.achievementsColumnCount);
    xmlWindow.y = xmlWindow.height * a + AchievementController.ACHIEVEMENTS_OFFSET_Y;
    let childByName = xmlWindow.findChildByName("bg_region");
    let childByName2 = xmlWindow.findChildByName("bg_unselected_bitmap");
    let childByName3 = xmlWindow.findChildByName("bg_selected_bitmap");
    if (childByName != null) {
      childByName.id = e;
      childByName.visible = achievementData != null;
      childByName.procedure = (...c) => this.onSelectAchievement(c[0], c[1]);
    }
    this.refreshBadgeImage(xmlWindow, achievementData);
    if (childByName2 != null) {
      childByName2.color =
        achievementData != null && this._unseenAchievements.has(achievementData.achievementId)
          ? AchievementController.UNSEEN_ACHIEVEMENT_BG_COLOR
          : 16777215;
      childByName2.visible = achievementData == null || achievementData !== this._achievement;
    }
    if (childByName3 != null) {
      childByName3.visible = achievementData != null && achievementData === this._achievement;
    }
    this._achievementsContainer.addChild(xmlWindow);
  }
  onWindowClose(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }
  onSelectCategory(windowEvent, windowModel) {
    let r = windowModel.id;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      let s = (this._categories?.categoryList.filter((o) => o.visibleInList()) ?? [])[r] ?? null;
      if (s != null) {
        this.pickCategory(s);
      }
    } else if (windowEvent.type === WindowMouseEvent.OUT) {
      this.refreshMouseOver(-999);
    } else {
      if (windowEvent.type === WindowMouseEvent.OVER) {
        this.refreshMouseOver(r);
      }
    }
  }
  pickCategory(category) {
    this._category = category;
    this._achievement = this._category.achievements[0] ?? null;
    this.refresh();
    this._questEngine?.send(new EventLogMessageComposer("Achievements", this._category.code, "Category selected"));
  }
  refreshMouseOver(e) {
    if (this._categoriesContainer != null)
      for (let i = 0; i < this._categoriesContainer.numChildren; i++) {
        let r = i === e;
        let a = this._categoriesContainer.getChildAt(i);
        if (a == null) continue;
        let childByName = a.findChildByName("category_bg_act");
        let childByName2 = a.findChildByName("category_bg_act_hover");
        let childByName3 = a.findChildByName("hover_container");
        if (childByName != null) {
          childByName.visible = !r;
        }
        if (childByName2 != null) {
          childByName2.visible = r;
        }
        if (childByName3 != null) {
          childByName3.x = r ? 0 : 1;
          childByName3.y = r ? 0 : 1;
        }
      }
  }
  onSelectAchievement(windowEvent, windowModel) {
    if (windowEvent.type !== WindowMouseEvent.CLICK || this._category == null) return;
    let r = this._category.achievements.filter((a) => this.achievementIsVisible(a));
    this._achievement = r[windowModel.id] ?? null;
    this.refresh();
    if (this._achievement != null) {
      this._questEngine?.send(
        new EventLogMessageComposer("Achievements", this._achievement.achievementId.toString(), "Achievement selected"),
      );
    }
  }
  onBack(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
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
    for (let i = 0; i < e.numChildren; i++) {
      let s = e.getChildAt(i);
      if (s != null && s.visible && s.height > 0) {
        s.y = t;
        t += s.height + r;
      }
    }
  }
  static getLowestPoint(e) {
    let t = 0;
    for (let i = 0; i < e.numChildren; i++) {
      let a = e.getChildAt(i);
      if (a?.visible) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  refreshBadgeImage(e, achievementData) {
    let childByName = e.findChildByName("achievement_pic_bitmap");
    let widget = childByName?.widget;
    let childByName2 = childByName?.rootWindow?.findChildByName("bitmap");
    if (childByName != null) {
      if (achievementData == null) {
        childByName.visible = false;
        return;
      }
      if (childByName2 != null) {
        childByName2.assetUri = "common_loading_icon";
      }
      if (widget != null) {
        widget.badgeId = this.getAchievedBadgeId(achievementData);
        widget.greyscale = !achievementData.firstLevelAchieved;
      }
      childByName.visible = true;
    }
  }
  refreshBadgeImageLarge(e, achievementData) {
    let childByName = e.findChildByName("achievement_pic_bitmap");
    let widget = childByName?.widget;
    let childByName2 = childByName?.rootWindow?.findChildByName("bitmap");
    if (childByName != null) {
      if (childByName2 != null) {
        childByName2.assetUri = "common_loading_icon";
      }
      if (widget != null) {
        widget.badgeId = this.getAchievedBadgeId(achievementData);
        widget.greyscale = !achievementData.firstLevelAchieved;
      }
      childByName.visible = true;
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
  getAchievedBadgeId(achievementData) {
    return achievementData.levelCount === 1 || achievementData.finalLevel
      ? achievementData.badgeId
      : (this._questEngine?.getPreviousLevelBadgeId(achievementData.badgeId) ?? achievementData.badgeId);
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

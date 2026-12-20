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
  onAchievements(achievementDataList, categoryCode) {
    if (this._categories == null && this._questEngine != null) {
      this._categories = new AchievementCategories(achievementDataList, this._questEngine);
    }
    if (!this._showOnAchievementsReceived) return;
    this._showOnAchievementsReceived = false;
    this.refresh();
    if (this._window != null) {
      this._window.visible = true;
      this._window.activate();
    }
    let pendingCategorySelect = this._pendingCategorySelect ?? categoryCode;
    let categoryByCode = this._categories?.getCategoryByCode(pendingCategorySelect) ?? null;
    if (categoryByCode != null) {
      this.pickCategory(categoryByCode);
      this._pendingCategorySelect = null;
    }
  }
  onAchievement(achievementData) {
    if (this._categories == null) return;
    let isSelected = this._achievement?.achievementId === achievementData.achievementId;
    if (!isSelected && !this._unseenAchievements.has(achievementData.achievementId)) {
      this._unseenAchievements.set(achievementData.achievementId, achievementData);
      this.broadcastUnseenAchievementsCount();
    }
    if (isSelected && achievementData.level > (this._achievement?.level ?? 0)) {
      this._achievement?.setMaxProgress();
      this._pendingLevel = achievementData;
      this.clearPendingLevelTimeout();
      this._pendingLevelTimeout = setTimeout(() => this.switchIntoPendingLevel(), 2e3);
    } else {
      this._categories.update(achievementData);
      if (isSelected) {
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
  update(elapsedMsecs) {
    this._levelProgressBar?.updateView(elapsedMsecs);
    this._totalProgressBar?.updateView(elapsedMsecs);
  }
  getAchievementLevel(categoryCode, badgePrefix) {
    let categoryByCode = this._categories?.getCategoryByCode(categoryCode) ?? null;
    if (categoryByCode == null) return 0;
    for (let achievementData of categoryByCode.achievements)
      if (achievementData.badgeId.indexOf(badgePrefix) === 0)
        return achievementData.finalLevel ? achievementData.level : Math.max(0, achievementData.level - 1);
    return 0;
  }
  broadcastUnseenAchievementsCount() {
    let unseenCount = 0;
    for (let achievementData of this._unseenAchievements.values())
      if (!this.isSkippedForUnseenBroadcast(achievementData.badgeId)) {
        unseenCount++;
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
    let index = 0;
    for (let category of this._categories.categoryList)
      if (category.visibleInList()) {
        this.refreshCategoryEntry(index, category);
        index++;
      }
    for (; index < AchievementController.CATEGORY_COLUMNS * AchievementController.CATEGORY_ROWS; index++)
      this.refreshCategoryEntry(index, null);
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
    let code = achievementData.code;
    if (code.indexOf("WF_") !== 0) return false;
    code = code.substring(3);
    for (let roomAchievementCode of this._questEngine?.getAchievementsInRoom() ?? [])
      if (roomAchievementCode === code) return true;
    return false;
  }
  refreshAchievementList() {
    if (this._window == null || this._achievementsContainer == null || this._category == null) {
      if (this._window?.findChildByName("achievements_list")) {
        this._window.findChildByName("achievements_list").visible = false;
      }
      return;
    }
    let achievementsList = this._window.findChildByName("achievements_list");
    if (achievementsList == null) return;
    for (achievementsList.visible = true; this._achievementsContainer.numChildren > 0;)
      this._achievementsContainer.removeChildAt(0)?.dispose();
    let visibleAchievements = this._category.achievements.filter((achievementData) =>
      this.achievementIsVisible(achievementData),
    );
    let index = 0;
    for (let achievementData of visibleAchievements) {
      this.refreshAchievementEntry(index, achievementData);
      index++;
    }
    let minEntryCount = AchievementController.ACHIEVEMENT_ROWS_MIN * this.achievementsColumnCount;
    for (; index < minEntryCount; index++) this.refreshAchievementEntry(index, null);
    this._achievementsContainer.height = AchievementController.getLowestPoint(this._achievementsContainer);
    achievementsList.height = this._achievementsContainer.height + 1;
    let achievementsScrollarea = this._window.findChildByName("achievements_scrollarea");
    let achievementsScrollbar = this._window.findChildByName("achievements_scrollbar");
    if (achievementsScrollarea != null) {
      achievementsScrollarea.height = achievementsList.height;
    }
    if (achievementsScrollbar != null) {
      achievementsScrollbar.visible = this.achievementsNeedScrolling;
      achievementsScrollbar.height = achievementsList.height;
    }
  }
  refreshAchievementsHeader() {
    if (this._achievementsHeaderCont == null) return;
    if (this._category == null || this._questEngine == null) {
      this._achievementsHeaderCont.visible = false;
      return;
    }
    this._achievementsHeaderCont.visible = true;
    let categoryNameText = this._achievementsHeaderCont.findChildByName("category_name_txt");
    if (categoryNameText != null) {
      categoryNameText.caption = this._questEngine.getAchievementCategoryName(this._category.code);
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
    let achievementNameText = this._achievementCont.findChildByName("achievement_name_txt");
    let achievementDescriptionText = this._achievementCont.findChildByName("achievement_desc_txt");
    if (achievementNameText != null) {
      achievementNameText.caption = this._questEngine.localization.getBadgeName(achievedBadgeId);
    }
    if (achievementDescriptionText != null) {
      let badgeDesc = this._questEngine.localization.getBadgeDesc(achievedBadgeId);
      achievementDescriptionText.caption = badgeDesc ?? "";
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
    let close = this._window.findChildByTag("close");
    let backButton = this._window.findChildByName("back_button");
    if (close != null) {
      close.procedure = (...args) => this.onWindowClose(args[0], args[1]);
    }
    if (backButton != null) {
      backButton.procedure = (...args) => this.onBack(args[0], args[1]);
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
  refreshCategoryEntry(index, achievementCategory) {
    if (this._categoriesContainer == null || this._questEngine == null) return;
    let xmlWindow = this._questEngine.getXmlWindow("AchievementCategory");
    if (xmlWindow == null) return;
    xmlWindow.name = index.toString();
    xmlWindow.x =
      (xmlWindow.width + AchievementController.CATEGORY_SPACING_X) * (index % AchievementController.CATEGORY_COLUMNS);
    xmlWindow.y =
      (xmlWindow.height + AchievementController.CATEGORY_SPACING_Y) *
        Math.floor(index / AchievementController.CATEGORY_COLUMNS) +
      AchievementController.CATEGORIES_OFFSET_Y;
    let categoryRegion = xmlWindow.findChildByName("category_region");
    if (categoryRegion != null) {
      categoryRegion.id = index;
      categoryRegion.procedure = (...args) => this.onSelectCategory(args[0], args[1]);
      categoryRegion.visible = achievementCategory != null;
    }
    let categoryBackgroundInact = xmlWindow.findChildByName("category_bg_inact");
    let categoryBackgroundAct = xmlWindow.findChildByName("category_bg_act");
    let categoryBgActHover = xmlWindow.findChildByName("category_bg_act_hover");
    let headerTxt = xmlWindow.findChildByName("header_txt");
    let completionTxt = xmlWindow.findChildByName("completion_txt");
    let categoryPicBitmap = xmlWindow.findChildByName("category_pic_bitmap");
    let unseenCountBorder = xmlWindow.findChildByName("unseen_count_border");
    let unseenCountTxt = xmlWindow.findChildByName("unseen_count");
    if (categoryBackgroundInact != null) {
      categoryBackgroundInact.visible = achievementCategory == null;
    }
    if (categoryBackgroundAct != null) {
      categoryBackgroundAct.visible = achievementCategory != null;
    }
    if (categoryBgActHover != null) {
      categoryBgActHover.visible = false;
    }
    if (headerTxt != null) {
      headerTxt.visible = achievementCategory != null;
    }
    if (completionTxt != null) {
      completionTxt.visible = achievementCategory != null;
    }
    if (categoryPicBitmap != null) {
      categoryPicBitmap.visible = achievementCategory != null;
    }
    if (unseenCountBorder != null) {
      unseenCountBorder.visible = false;
    }
    if (achievementCategory != null) {
      if (headerTxt != null) {
        headerTxt.caption = this._questEngine.getAchievementCategoryName(achievementCategory.code);
      }
      if (completionTxt != null) {
        completionTxt.caption = `${achievementCategory.getProgress()}/${achievementCategory.getMaxProgress()}`;
      }
      this._questEngine.setupAchievementCategoryImage(xmlWindow, achievementCategory, true);
      let categoryUnseenCount = this.getCategoryUnseenCount(achievementCategory.code);
      if (categoryUnseenCount > 0) {
        if (unseenCountBorder != null) {
          unseenCountBorder.visible = true;
        }
        if (unseenCountTxt != null) {
          unseenCountTxt.caption = categoryUnseenCount.toString();
        }
      }
    }
    this._categoriesContainer.addChild(xmlWindow);
  }
  refreshAchievementEntry(index, achievementData) {
    if (this._achievementsContainer == null || this._questEngine == null) return;
    let xmlWindow = this._questEngine.getXmlWindow("Achievement");
    if (xmlWindow == null) return;
    let row = Math.floor(index / this.achievementsColumnCount);
    xmlWindow.x = (xmlWindow.width + (this.achievementsNeedScrolling ? 5 : 0)) * (index % this.achievementsColumnCount);
    xmlWindow.y = xmlWindow.height * row + AchievementController.ACHIEVEMENTS_OFFSET_Y;
    let backgroundRegion = xmlWindow.findChildByName("bg_region");
    let backgroundUnselectedBitmap = xmlWindow.findChildByName("bg_unselected_bitmap");
    let backgroundSelectedBitmap = xmlWindow.findChildByName("bg_selected_bitmap");
    if (backgroundRegion != null) {
      backgroundRegion.id = index;
      backgroundRegion.visible = achievementData != null;
      backgroundRegion.procedure = (...args) => this.onSelectAchievement(args[0], args[1]);
    }
    this.refreshBadgeImage(xmlWindow, achievementData);
    if (backgroundUnselectedBitmap != null) {
      backgroundUnselectedBitmap.color =
        achievementData != null && this._unseenAchievements.has(achievementData.achievementId)
          ? AchievementController.UNSEEN_ACHIEVEMENT_BG_COLOR
          : 16777215;
      backgroundUnselectedBitmap.visible = achievementData == null || achievementData !== this._achievement;
    }
    if (backgroundSelectedBitmap != null) {
      backgroundSelectedBitmap.visible = achievementData != null && achievementData === this._achievement;
    }
    this._achievementsContainer.addChild(xmlWindow);
  }
  onWindowClose(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }
  onSelectCategory(windowEvent, windowModel) {
    let index = windowModel.id;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      let selectedCategory =
        (this._categories?.categoryList.filter((category) => category.visibleInList()) ?? [])[index] ?? null;
      if (selectedCategory != null) {
        this.pickCategory(selectedCategory);
      }
    } else if (windowEvent.type === WindowMouseEvent.OUT) {
      this.refreshMouseOver(-999);
    } else {
      if (windowEvent.type === WindowMouseEvent.OVER) {
        this.refreshMouseOver(index);
      }
    }
  }
  pickCategory(category) {
    this._category = category;
    this._achievement = this._category.achievements[0] ?? null;
    this.refresh();
    this._questEngine?.send(new EventLogMessageComposer("Achievements", this._category.code, "Category selected"));
  }
  refreshMouseOver(hoverIndex) {
    if (this._categoriesContainer != null)
      for (let i = 0; i < this._categoriesContainer.numChildren; i++) {
        let hovered = i === hoverIndex;
        let categoryEntry = this._categoriesContainer.getChildAt(i);
        if (categoryEntry == null) continue;
        let categoryBackgroundAct = categoryEntry.findChildByName("category_bg_act");
        let categoryBackgroundActHover = categoryEntry.findChildByName("category_bg_act_hover");
        let hoverContainer = categoryEntry.findChildByName("hover_container");
        if (categoryBackgroundAct != null) {
          categoryBackgroundAct.visible = !hovered;
        }
        if (categoryBackgroundActHover != null) {
          categoryBackgroundActHover.visible = hovered;
        }
        if (hoverContainer != null) {
          hoverContainer.x = hovered ? 0 : 1;
          hoverContainer.y = hovered ? 0 : 1;
        }
      }
  }
  onSelectAchievement(windowEvent, windowModel) {
    if (windowEvent.type !== WindowMouseEvent.CLICK || this._category == null) return;
    let visibleAchievements = this._category.achievements.filter((achievementData) =>
      this.achievementIsVisible(achievementData),
    );
    this._achievement = visibleAchievements[windowModel.id] ?? null;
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
        for (let [achievementId, achievementData] of [...this._unseenAchievements.entries()])
          if (achievementData.category === this._category.code) {
            this._unseenAchievements.delete(achievementId);
          }
        this.broadcastUnseenAchievementsCount();
      }
      this._category = null;
      this._achievement = null;
      this.refresh();
    }
  }
  static moveAllChildrenToColumn(container, nextY, spacing) {
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child != null && child.visible && child.height > 0) {
        child.y = nextY;
        nextY += child.height + spacing;
      }
    }
  }
  static getLowestPoint(container) {
    let lowestPoint = 0;
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child?.visible) {
        lowestPoint = Math.max(lowestPoint, child.y + child.height);
      }
    }
    return lowestPoint;
  }
  refreshBadgeImage(container, achievementData) {
    let achievementPicBitmap = container.findChildByName("achievement_pic_bitmap");
    let widget = achievementPicBitmap?.widget;
    let bitmap = achievementPicBitmap?.rootWindow?.findChildByName("bitmap");
    if (achievementPicBitmap != null) {
      if (achievementData == null) {
        achievementPicBitmap.visible = false;
        return;
      }
      if (bitmap != null) {
        bitmap.assetUri = "common_loading_icon";
      }
      if (widget != null) {
        widget.badgeId = this.getAchievedBadgeId(achievementData);
        widget.greyscale = !achievementData.firstLevelAchieved;
      }
      achievementPicBitmap.visible = true;
    }
  }
  refreshBadgeImageLarge(container, achievementData) {
    let achievementPicBitmap = container.findChildByName("achievement_pic_bitmap");
    let widget = achievementPicBitmap?.widget;
    let bitmap = achievementPicBitmap?.rootWindow?.findChildByName("bitmap");
    if (achievementPicBitmap != null) {
      if (bitmap != null) {
        bitmap.assetUri = "common_loading_icon";
      }
      if (widget != null) {
        widget.badgeId = this.getAchievedBadgeId(achievementData);
        widget.greyscale = !achievementData.firstLevelAchieved;
      }
      achievementPicBitmap.visible = true;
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
  isSkippedForUnseenBroadcast(badgeId) {
    let skippedBadgeIds =
      this._questEngine?.getProperty("toolbar.unseen_notification.skipped_badge_ids").split(",") ?? [];
    for (let skippedBadgeId of skippedBadgeIds)
      if (skippedBadgeId !== "" && badgeId.indexOf(skippedBadgeId) !== -1) return true;
    return false;
  }
  getCategoryUnseenCount(categoryCode) {
    let count = 0;
    for (let achievementData of this._unseenAchievements.values())
      if (achievementData.category === categoryCode) {
        count++;
      }
    return count;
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

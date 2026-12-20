var NextQuestTimer = class NextQuestTimer {
  constructor(questEngine) {
    this._questEngine = questEngine;
  }
  static {
    __name(this, "NextQuestTimer");
  }
  static REFRESH_PERIOD_IN_MSECS = 1e3;
  static TOOLBAR_EXTENSION_ID = "next_quest";
  _expanded = false;
  _msecsToRefresh = 0;
  _quest = null;
  _window = null;
  dispose() {
    if (this._questEngine?.toolbar?.extensionView != null) {
      this._questEngine.toolbar.extensionView.detachExtension(NextQuestTimer.TOOLBAR_EXTENSION_ID);
    }
    this._questEngine = null;
    this._quest = null;
    this._window?.dispose();
    this._window = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  onQuestCancelled() {
    this._quest = null;
    this.close();
  }
  onRoomExit() {
    if (this._window == null || !this._window.visible) return;
    let moreInfoRegion = this._window.findChildByName("more_info_region");
    let moreInfoText = this._window.findChildByName("more_info_txt");
    if (moreInfoRegion != null) {
      moreInfoRegion.visible = false;
    }
    if (moreInfoText != null) {
      moreInfoText.visible = false;
    }
  }
  onQuest(quest) {
    if (quest.waitPeriodSeconds < 1) {
      this.close();
      return;
    }
    this._quest = quest;
    this.prepareWindow();
    this.refreshVisibility();
    if (this._window != null) {
      this._window.visible = true;
      this._questEngine?.toolbar?.extensionView?.attachExtension(NextQuestTimer.TOOLBAR_EXTENSION_ID, this._window);
    }
  }
  update(elapsedMsecs) {
    if (!(this._window == null || !this._window.visible)) {
      this._msecsToRefresh -= elapsedMsecs;
      !(this._msecsToRefresh > 0) && ((this._msecsToRefresh = NextQuestTimer.REFRESH_PERIOD_IN_MSECS), this.refresh());
    }
  }
  isVisible() {
    return this._window?.visible === true;
  }
  close() {
    if (!(this._window == null || !this._window.visible)) {
      this._window.visible = false;
      this._questEngine?.toolbar?.extensionView?.detachExtension(NextQuestTimer.TOOLBAR_EXTENSION_ID);
    }
  }
  prepareWindow() {
    if (
      this._window != null ||
      this._questEngine == null ||
      ((this._window = this._questEngine.getXmlWindow("NextQuestTimer")), this._window == null)
    )
      return;
    this._window.x = 0;
    this._window.y = 0;
    let moreInfoRegion = this._window.findChildByName("more_info_region");
    let questTimerExpanded = this._window.findChildByName("quest_timer_expanded");
    let questTimerContracted = this._window.findChildByName("quest_timer_contracted");
    if (moreInfoRegion != null) {
      moreInfoRegion.procedure = (...args) => this.onMoreInfo(args[0], args[1]);
    }
    if (questTimerExpanded != null) {
      questTimerExpanded.procedure = (...args) => this.onToggleExpanded(args[0], args[1]);
    }
    if (questTimerContracted != null) {
      questTimerContracted.procedure = (...args) => this.onToggleExpanded(args[0], args[1]);
    }
  }
  refresh() {
    if (this._questEngine == null || this._quest == null || this._window == null) return;
    let waitPeriodSeconds = this._quest.waitPeriodSeconds;
    if (waitPeriodSeconds < 1) {
      this.close();
      this._quest.waitPeriodSeconds = 0;
      this._questEngine.questController.onQuest(this._quest);
      return;
    }
    let friendlyTime = FriendlyTime.getFriendlyTime(this._questEngine.localization, waitPeriodSeconds);
    let delayedMessageKey = `${this._quest.getCampaignLocalizationKey()}.delayedmsg`;
    this._questEngine.localization.registerParameter("quests.nextquesttimer.caption.contracted", "time", friendlyTime);
    this._questEngine.localization.registerParameter(delayedMessageKey, "time", friendlyTime);
    let questHeaderText = this._window.findChildByName("quest_header_txt");
    let descriptionText = this._window.findChildByName("desc_txt");
    if (questHeaderText != null) {
      questHeaderText.caption = this._questEngine.localization.getLocalization(
        `quests.nextquesttimer.caption.${this._expanded ? "expanded" : "contracted"}`,
      );
    }
    if (descriptionText != null) {
      descriptionText.caption = this._questEngine.localization.getLocalization(delayedMessageKey, delayedMessageKey);
    }
  }
  refreshVisibility() {
    if (this._window == null || this._questEngine == null) return;
    let questTimerExpanded = this._window.findChildByName("quest_timer_expanded");
    let questTimerContracted = this._window.findChildByName("quest_timer_contracted");
    let moreInfoText = this._window.findChildByName("more_info_txt");
    let moreInfoRegion = this._window.findChildByName("more_info_region");
    let questPicBitmap = this._window.findChildByName("quest_pic_bitmap");
    let descTxt = this._window.findChildByName("desc_txt");
    if (questTimerExpanded != null) {
      questTimerExpanded.visible = this._expanded;
    }
    if (questTimerContracted != null) {
      questTimerContracted.visible = !this._expanded;
    }
    if (moreInfoText != null) {
      moreInfoText.visible = this._expanded && this._questEngine.currentlyInRoom;
    }
    if (moreInfoRegion != null) {
      moreInfoRegion.visible = this._expanded && this._questEngine.currentlyInRoom;
    }
    if (questPicBitmap != null) {
      questPicBitmap.visible = this._expanded;
    }
    if (descTxt != null) {
      descTxt.visible = this._expanded;
    }
    this.refresh();
  }
  onMoreInfo(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._quest == null || this._questEngine == null)) {
      this._questEngine.questController.questDetails.showDetails(this._quest);
    }
  }
  onToggleExpanded(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._expanded = !this._expanded;
      this.refreshVisibility();
    }
  }
};

var MainWindow = class {
  constructor(questEngine) {
    this._questEngine = questEngine;
    this._calendar = new Calendar(this._questEngine, this);
    this._catalogPromo = new CatalogPromo(this._questEngine);
    this._rareTeaser = new RareTeaser(this._questEngine);
    this._questEngine?.events.addEventListener?.(QuestsListEvent.QUESTS_SEASONAL, this.onSeasonalQuests);
    this._questEngine?.events.addEventListener?.(QuestCompletedEvent.QUEST_SEASONAL, this.onSeasonalQuestCompleted);
  }
  static {
    __name(this, "MainWindow");
  }
  _window = null;
  _windowToggle = null;
  _calendar;
  _catalogPromo;
  _rareTeaser;
  _seasonalQuestsRequested = false;
  _currentDay = 0;
  dispose() {
    if (this._questEngine != null) {
      this._questEngine.events.removeEventListener?.(QuestsListEvent.QUESTS_SEASONAL, this.onSeasonalQuests);
      this._questEngine.events.removeEventListener?.(QuestCompletedEvent.QUEST_SEASONAL, this.onSeasonalQuestCompleted);
      this._questEngine = null;
    }
    this._window?.dispose();
    this._window = null;
    this._windowToggle?.dispose();
    this._windowToggle = null;
    this._calendar?.close();
    this._calendar?.dispose();
    this._calendar = null;
    this._catalogPromo?.dispose();
    this._catalogPromo = null;
    this._rareTeaser?.dispose();
    this._rareTeaser = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  isVisible() {
    return this._window?.visible === true;
  }
  close() {
    this._calendar?.close();
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  onRoomExit() {
    this.close();
  }
  onToolbarClick() {
    if (this._window == null) {
      this._questEngine?.requestSeasonalQuests();
      return;
    }
    if (this._windowToggle == null || this._windowToggle.disposed) {
      this._windowToggle = new WindowToggle(
        this._window,
        this._window.desktop,
        this._questEngine?.requestSeasonalQuests.bind(this._questEngine) ?? null,
        this.close.bind(this),
      );
    }
    this._windowToggle.toggle();
  }
  getCalendarImageGalleryHost() {
    let seasonalCampaignCodePrefix = this._questEngine?.getSeasonalCampaignCodePrefix() ?? "";
    return `${this._questEngine?.configuration?.getProperty("image.library.url") ?? ""}${seasonalCampaignCodePrefix}_quest_calendar/`;
  }
  onQuests(quests, show) {
    if (!(!this.isVisible() && !show)) {
      this._currentDay = this.resolveCurrentDay(quests);
      this._calendar?.onQuests(quests);
      this.refresh();
      if (show && this._window != null) {
        this._window.visible = true;
        this._window.activate();
      }
    }
  }
  onActivityPoints(activityPointType, amount) {
    this._catalogPromo?.onActivityPoints(activityPointType, amount);
  }
  update(deltaMs) {
    if (
      this._questEngine?.configuration != null &&
      this._questEngine.isFirstLoginOfDay &&
      !this._seasonalQuestsRequested &&
      this._questEngine.isSeasonalCalendarEnabled()
    ) {
      this._questEngine.requestSeasonalQuests();
      this._seasonalQuestsRequested = true;
    }
  }
  get currentDay() {
    return this._currentDay;
  }
  get catalogPromo() {
    return this._catalogPromo;
  }
  onSeasonalQuests = __name((event) => {
    this.onQuests(event.quests, true);
  }, "onSeasonalQuests");
  onSeasonalQuestCompleted = __name((event) => {
    (
      this._questEngine?.questController.getTracker(event.questData.campaignChainCode) ?? null
    )?.forceWindowCloseAfterAnimationsFinished();
    this._questEngine?.requestSeasonalQuests();
  }, "onSeasonalQuestCompleted");
  resolveCurrentDay(quests) {
    let currentDay = 0;
    for (let quest of quests)
      if (this._questEngine?.isSeasonalQuest(quest)) {
        currentDay = Math.max(currentDay, quest.sortOrder);
      }
    return currentDay;
  }
  refresh() {
    this.prepareWindow();
    this._calendar?.refresh();
    this._catalogPromo?.refresh();
    this._rareTeaser?.refresh();
  }
  prepareWindow() {
    if (
      this._window != null ||
      ((this._window = this._questEngine?.getXmlWindow("SeasonalCalendar")), this._window == null)
    )
      return;
    let captionKey = `quests.${this._questEngine?.getSeasonalCampaignCodePrefix() ?? ""}.title`;
    this._window.caption =
      this._questEngine?.localization.getLocalizationWithParams(captionKey, captionKey) ?? captionKey;
    if (this._window.findChildByTag("close")) {
      this._window.findChildByTag("close").procedure = this.onWindowClose;
    }
    this._calendar?.prepare(this._window);
    this._catalogPromo?.prepare(this._window);
    this._rareTeaser?.prepare(this._window);
    this._window.center();
  }
  onWindowClose = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }, "onWindowClose");
};

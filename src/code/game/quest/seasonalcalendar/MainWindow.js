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
  onQuests(e, t) {
    if (!(!this.isVisible() && !t)) {
      this._currentDay = this.resolveCurrentDay(e);
      this._calendar?.onQuests(e);
      this.refresh();
      if (t && this._window != null) {
        this._window.visible = true;
        this._window.activate();
      }
    }
  }
  onActivityPoints(e, t) {
    this._catalogPromo?.onActivityPoints(e, t);
  }
  update(e) {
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
  onSeasonalQuests = __name((e) => {
    this.onQuests(e.quests, true);
  }, "onSeasonalQuests");
  onSeasonalQuestCompleted = __name((e) => {
    (
      this._questEngine?.questController.getTracker(e.questData.campaignChainCode) ?? null
    )?.forceWindowCloseAfterAnimationsFinished();
    this._questEngine?.requestSeasonalQuests();
  }, "onSeasonalQuestCompleted");
  resolveCurrentDay(e) {
    let t = 0;
    for (let r of e)
      if (this._questEngine?.isSeasonalQuest(r)) {
        t = Math.max(t, r.sortOrder);
      }
    return t;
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
    let e = `quests.${this._questEngine?.getSeasonalCampaignCodePrefix() ?? ""}.title`;
    this._window.caption = this._questEngine?.localization.getLocalizationWithParams(e, e) ?? e;
    if (this._window.findChildByTag("close")) {
      this._window.findChildByTag("close").procedure = this.onWindowClose;
    }
    this._calendar?.prepare(this._window);
    this._catalogPromo?.prepare(this._window);
    this._rareTeaser?.prepare(this._window);
    this._window.center();
  }
  onWindowClose = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }, "onWindowClose");
};

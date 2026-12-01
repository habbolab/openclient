var QuestController = class {
  constructor(e, t = null) {
    this._questEngine = e;
    this._seasonalCalendarWindow = t;
    this._questsList = new QuestsList(this._questEngine);
    this._questDetails = new QuestDetails(this._questEngine);
    this._questCompleted = new QuestCompleted(this._questEngine);
    this._nextQuestTimer = new NextQuestTimer(this._questEngine);
  }
  static {
    __name(this, "QuestController");
  }
  _nextQuestTimer;
  _questCompleted;
  _questDetails;
  _questTrackers = new Map();
  _questsList;
  onToolbarClick() {
    if (this._questEngine?.isSeasonalCalendarEnabled() && this._seasonalCalendarWindow != null) {
      this._seasonalCalendarWindow.onToolbarClick();
      this._questsList.close();
      return;
    }
    this._questsList.onToolbarClick();
  }
  getTracker(e) {
    return this.getOrCreateTracker(e, false);
  }
  onQuest(e) {
    let t = this.getOrCreateTracker(e.campaignChainCode);
    if (t != null) {
      t.onQuest(e);
      if (t.campaignChainCode == null) {
        this._questTrackers.delete(e.campaignChainCode);
      }
      this._questDetails.onQuest(e);
      this._questCompleted.onQuest(e);
      this._nextQuestTimer.onQuest(e);
    }
  }
  onQuestCompleted(e, t) {
    this.getOrCreateTracker(e.campaignChainCode)?.onQuestCompleted(e, t);
    this._questDetails.onQuestCompleted(e);
    this._questCompleted.onQuestCompleted(e, t);
  }
  onQuestCancelled(e) {
    this.getOrCreateTracker(e, false)?.onQuestCancelled();
    this._questDetails.onQuestCancelled(e);
    this._questCompleted.onQuestCancelled();
    this._nextQuestTimer.onQuestCancelled();
  }
  onRoomEnter() {
    let e = this.getDefaultCampaign();
    if (e !== "") {
      this.getOrCreateTracker(e)?.startDefaultCampaign(e);
    }
  }
  onRoomExit() {
    this._questsList.onRoomExit();
    this._seasonalCalendarWindow?.onRoomExit();
    for (let e of this._questTrackers.values()) e.onRoomExit();
    this._questDetails.onRoomExit();
    this._nextQuestTimer.onRoomExit();
  }
  update(e) {
    this._questCompleted.update(e);
    for (let t of this._questTrackers.values()) t.update(e);
    this._nextQuestTimer.update(e);
    this._questsList.update(e);
    this._questDetails.update(e);
    this._seasonalCalendarWindow?.update(e);
    this.cleanTrackers(false);
  }
  dispose() {
    this._questEngine = null;
    this._questsList.dispose();
    this.cleanTrackers(true);
    this._questTrackers.clear();
    this._questDetails.dispose();
    this._questCompleted.dispose();
    this._nextQuestTimer.dispose();
    this._seasonalCalendarWindow?.dispose();
    this._seasonalCalendarWindow = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  get questsList() {
    return this._questsList;
  }
  get questDetails() {
    return this._questDetails;
  }
  get seasonalCalendarWindow() {
    return this._seasonalCalendarWindow;
  }
  onActivityPoints(e, t) {
    this._seasonalCalendarWindow?.onActivityPoints(e, t);
  }
  getDefaultCampaign() {
    return this._questEngine?.getProperty("questing.defaultCampaign") ?? "";
  }
  getOrCreateTracker(e, t = true) {
    let r = this._questTrackers.get(e) ?? null;
    if (r == null && t && this._questEngine != null) {
      r = new QuestTracker(this._questEngine);
      this._questTrackers.set(e, r);
    }
    return r;
  }
  cleanTrackers(e) {
    let t = [];
    for (let [r, a] of this._questTrackers.entries())
      if (a.canBeDisposed || e) {
        a.dispose();
        t.push(r);
      }
    for (let r of t) this._questTrackers.delete(r);
  }
};

var QuestController = class {
  constructor(questEngine, seasonalCalendarWindow = null) {
    this._questEngine = questEngine;
    this._seasonalCalendarWindow = seasonalCalendarWindow;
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
  onQuest(questMessageData) {
    let orCreateTracker = this.getOrCreateTracker(questMessageData.campaignChainCode);
    if (orCreateTracker != null) {
      orCreateTracker.onQuest(questMessageData);
      if (orCreateTracker.campaignChainCode == null) {
        this._questTrackers.delete(questMessageData.campaignChainCode);
      }
      this._questDetails.onQuest(questMessageData);
      this._questCompleted.onQuest(questMessageData);
      this._nextQuestTimer.onQuest(questMessageData);
    }
  }
  onQuestCompleted(questMessageData, t) {
    this.getOrCreateTracker(questMessageData.campaignChainCode)?.onQuestCompleted(questMessageData, t);
    this._questDetails.onQuestCompleted(questMessageData);
    this._questCompleted.onQuestCompleted(questMessageData, t);
  }
  onQuestCancelled(event) {
    this.getOrCreateTracker(event, false)?.onQuestCancelled();
    this._questDetails.onQuestCancelled(event);
    this._questCompleted.onQuestCancelled();
    this._nextQuestTimer.onQuestCancelled();
  }
  onRoomEnter() {
    let defaultCampaign = this.getDefaultCampaign();
    if (defaultCampaign !== "") {
      this.getOrCreateTracker(defaultCampaign)?.startDefaultCampaign(defaultCampaign);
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

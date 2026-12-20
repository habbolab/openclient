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
  getTracker(campaignChainCode) {
    return this.getOrCreateTracker(campaignChainCode, false);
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
  onQuestCompleted(questMessageData, showDialog) {
    this.getOrCreateTracker(questMessageData.campaignChainCode)?.onQuestCompleted(questMessageData, showDialog);
    this._questDetails.onQuestCompleted(questMessageData);
    this._questCompleted.onQuestCompleted(questMessageData, showDialog);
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
    for (let tracker of this._questTrackers.values()) tracker.onRoomExit();
    this._questDetails.onRoomExit();
    this._nextQuestTimer.onRoomExit();
  }
  update(deltaMs) {
    this._questCompleted.update(deltaMs);
    for (let tracker of this._questTrackers.values()) tracker.update(deltaMs);
    this._nextQuestTimer.update(deltaMs);
    this._questsList.update(deltaMs);
    this._questDetails.update(deltaMs);
    this._seasonalCalendarWindow?.update(deltaMs);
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
  onActivityPoints(activityPointType, amount) {
    this._seasonalCalendarWindow?.onActivityPoints(activityPointType, amount);
  }
  getDefaultCampaign() {
    return this._questEngine?.getProperty("questing.defaultCampaign") ?? "";
  }
  getOrCreateTracker(campaignChainCode, create = true) {
    let tracker = this._questTrackers.get(campaignChainCode) ?? null;
    if (tracker == null && create && this._questEngine != null) {
      tracker = new QuestTracker(this._questEngine);
      this._questTrackers.set(campaignChainCode, tracker);
    }
    return tracker;
  }
  cleanTrackers(disposeAll) {
    let expiredCodes = [];
    for (let [code, tracker] of this._questTrackers.entries())
      if (tracker.canBeDisposed || disposeAll) {
        tracker.dispose();
        expiredCodes.push(code);
      }
    for (let expiredCode of expiredCodes) this._questTrackers.delete(expiredCode);
  }
};

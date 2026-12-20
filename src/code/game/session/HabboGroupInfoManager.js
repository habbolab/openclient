var HabboGroupInfoManager = class {
  constructor(sessionDataManager) {
    this._sessionDataManager = sessionDataManager;
    if (this._sessionDataManager?.communication != null) {
      this._roomReadyEvent = this._sessionDataManager.communication.addHabboConnectionMessageEvent(
        new RoomReadyMessageEvent(this.onRoomReady),
      );
      this._groupBadgesEvent = this._sessionDataManager.communication.addHabboConnectionMessageEvent(
        new HabboGroupBadgesMessageEvent(this.onHabboGroupBadges),
      );
    }
  }
  static {
    __name(this, "HabboGroupInfoManager");
  }
  _badges = new HabboMap();
  _roomReadyEvent = null;
  _groupBadgesEvent = null;
  get disposed() {
    return this._sessionDataManager == null;
  }
  dispose() {
    if (!this.disposed) {
      this._sessionDataManager?.communication?.removeHabboConnectionMessageEvent(this._roomReadyEvent);
      this._sessionDataManager?.communication?.removeHabboConnectionMessageEvent(this._groupBadgesEvent);
      this._badges.dispose();
      this._sessionDataManager = null;
    }
  }
  getBadgeId(groupId) {
    return this._badges.getValue(groupId) ?? "";
  }
  onRoomReady = __name((event) => {
    this._sessionDataManager?.send(new GetHabboGroupBadgesMessageComposer());
  }, "onRoomReady");
  onHabboGroupBadges = __name((event) => {
    let badges = event.badges;
    for (let i = 0; i < badges.length; i++) {
      let key = badges.getKey(i);
      this._badges.remove(key);
      this._badges.add(key, String(badges.getWithIndex(i) ?? ""));
    }
  }, "onHabboGroupBadges");
};

var HabboGroupInfoManager = class {
  constructor(e) {
    this._sessionDataManager = e;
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
  getBadgeId(e) {
    return this._badges.getValue(e) ?? "";
  }
  onRoomReady = __name((e) => {
    this._sessionDataManager?.send(new GetHabboGroupBadgesMessageComposer());
  }, "onRoomReady");
  onHabboGroupBadges = __name((e) => {
    let t = e.badges;
    for (let r = 0; r < t.length; r++) {
      let a = t.getKey(r);
      this._badges.remove(a);
      this._badges.add(a, String(t.getWithIndex(r) ?? ""));
    }
  }, "onHabboGroupBadges");
};

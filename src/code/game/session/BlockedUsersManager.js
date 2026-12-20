var BlockedUsersManager = class {
  constructor(sessionDataManager) {
    this._sessionDataManager = sessionDataManager;
    if (this._sessionDataManager?.communication != null) {
      this._blockUserUpdateEvent = this._sessionDataManager.communication.addHabboConnectionMessageEvent(
        new BlockUserUpdateMessageEvent(this.onBlockUpdate),
      );
      this._blockListEvent = this._sessionDataManager.communication.addHabboConnectionMessageEvent(
        new BlockListMessageEvent(this.onBlockList),
      );
    }
  }
  static {
    __name(this, "BlockedUsersManager");
  }
  _blockUserUpdateEvent = null;
  _blockListEvent = null;
  _blockedUsersManagerBlockedUserIds = new Set();
  get disposed() {
    return this._sessionDataManager == null;
  }
  dispose() {
    if (!this.disposed) {
      this._sessionDataManager?.communication?.removeHabboConnectionMessageEvent(this._blockUserUpdateEvent);
      this._sessionDataManager?.communication?.removeHabboConnectionMessageEvent(this._blockListEvent);
      this._blockUserUpdateEvent = null;
      this._blockListEvent = null;
      this._blockedUsersManagerBlockedUserIds.clear();
      this._sessionDataManager = null;
    }
  }
  initBlockList() {
    this._sessionDataManager?.send(new BlockListInitComposer());
  }
  blockUser(e) {
    this._sessionDataManager?.send(new BlockUserMessageComposer(e));
  }
  unblockUser(e) {
    this._sessionDataManager?.send(new UnblockUserMessageComposer(e));
  }
  isBlocked(e) {
    return this._blockedUsersManagerBlockedUserIds.has(e);
  }
  onBlockList = __name((e) => {
    this._blockedUsersManagerBlockedUserIds.clear();
    for (let t of e.blockedUserIds) this._blockedUsersManagerBlockedUserIds.add(t);
  }, "onBlockList");
  onBlockUpdate = __name((e) => {
    switch (e.result) {
      case BlockUserUpdateMessageEvent.BLOCKED:
        this._blockedUsersManagerBlockedUserIds.add(e.userId);
        this._sessionDataManager?.notifications?.addItem("${notification.blocked_player}", NotificationType.INFO);
        break;
      case BlockUserUpdateMessageEvent.UNBLOCKED:
        this._blockedUsersManagerBlockedUserIds.delete(e.userId);
        this._sessionDataManager?.notifications?.addItem("${notification.unblocked_player}", NotificationType.INFO);
        break;
    }
  }, "onBlockUpdate");
};

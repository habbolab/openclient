var IgnoredUsersManager = class {
  constructor(sessionDataManager) {
    this._sessionDataManager = sessionDataManager;
    if (this._sessionDataManager?.communication != null) {
      this._ignoreResultEvent = this._sessionDataManager.communication.addHabboConnectionMessageEvent(
        new IgnoreResultMessageEvent(this.onIgnoreResult),
      );
      this._ignoredUsersEvent = this._sessionDataManager.communication.addHabboConnectionMessageEvent(
        new IgnoredUsersMessageEvent(this.onIgnoreList),
      );
    }
  }
  static {
    __name(this, "IgnoredUsersManager");
  }
  _ignoreResultEvent = null;
  _ignoredUsersEvent = null;
  _ignoredUserIds = [];
  get disposed() {
    return this._sessionDataManager == null;
  }
  dispose() {
    if (!this.disposed) {
      this._sessionDataManager?.communication?.removeHabboConnectionMessageEvent(this._ignoreResultEvent);
      this._sessionDataManager?.communication?.removeHabboConnectionMessageEvent(this._ignoredUsersEvent);
      this._ignoreResultEvent = null;
      this._ignoredUsersEvent = null;
      this._sessionDataManager = null;
    }
  }
  initIgnoreList() {
    this._sessionDataManager?.send(new GetIgnoredUsersMessageComposer());
  }
  ignoreUser(userId) {
    this._sessionDataManager?.send(new IgnoreUserMessageComposer(userId));
  }
  unignoreUser(userId) {
    this._sessionDataManager?.send(new UnignoreUserMessageComposer(userId));
  }
  isIgnored(ignoredUserId) {
    return this._ignoredUserIds.includes(ignoredUserId);
  }
  onIgnoreList = __name((event) => {
    this._ignoredUserIds = [...event.ignoredUserIds];
  }, "onIgnoreList");
  onIgnoreResult = __name((event) => {
    let userId = event.userId;
    switch (event.result) {
      case 1:
        this.addUserToIgnoreList(userId);
        break;
      case 2:
        this.addUserToIgnoreList(userId);
        this._ignoredUserIds.shift();
        break;
      case 3:
        this.removeUserFromIgnoreList(userId);
        break;
    }
  }, "onIgnoreResult");
  addUserToIgnoreList(ignoredUserId) {
    if (!this._ignoredUserIds.includes(ignoredUserId)) {
      this._ignoredUserIds.push(ignoredUserId);
    }
  }
  removeUserFromIgnoreList(ignoredUserId) {
    let index = this._ignoredUserIds.indexOf(ignoredUserId);
    if (index >= 0) {
      this._ignoredUserIds.splice(index, 1);
    }
  }
};

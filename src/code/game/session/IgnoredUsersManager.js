var IgnoredUsersManager = class {
  constructor(e) {
    this._sessionDataManager = e;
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
  ignoreUser(e) {
    this._sessionDataManager?.send(new IgnoreUserMessageComposer(e));
  }
  unignoreUser(e) {
    this._sessionDataManager?.send(new UnignoreUserMessageComposer(e));
  }
  isIgnored(e) {
    return this._ignoredUserIds.includes(e);
  }
  onIgnoreList = __name((e) => {
    this._ignoredUserIds = [...e.ignoredUserIds];
  }, "onIgnoreList");
  onIgnoreResult = __name((e) => {
    let t = e.userId;
    switch (e.result) {
      case 1:
        this.addUserToIgnoreList(t);
        break;
      case 2:
        this.addUserToIgnoreList(t);
        this._ignoredUserIds.shift();
        break;
      case 3:
        this.removeUserFromIgnoreList(t);
        break;
    }
  }, "onIgnoreResult");
  addUserToIgnoreList(e) {
    if (!this._ignoredUserIds.includes(e)) {
      this._ignoredUserIds.push(e);
    }
  }
  removeUserFromIgnoreList(e) {
    let t = this._ignoredUserIds.indexOf(e);
    if (t >= 0) {
      this._ignoredUserIds.splice(t, 1);
    }
  }
};

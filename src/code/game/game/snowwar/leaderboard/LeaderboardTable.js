var LeaderboardTable = class LeaderboardTable {
  constructor(e) {
    this._gameEngine = e;
    this._sessionUserId = this._gameEngine?.sessionDataManager?.userId ?? -1;
    this._viewSize = this._gameEngine?.config?.getInteger("games.highscores.viewSize", 8) ?? 8;
    this._windowSize = this._gameEngine?.config?.getInteger("games.highscores.windowSize", 50) ?? 50;
  }
  static {
    __name(this, "LeaderboardTable");
  }
  static SCROLL_DOWN = 0;
  static SCROLL_UP = 1;
  _scrolling = false;
  _sessionUserId = -1;
  _favouriteGroupId = -1;
  _disposed = false;
  _entries = null;
  _currentIndex = -1;
  _totalListSize = -1;
  _viewSize = 8;
  _windowSize = 50;
  _requestPending = true;
  _requestedGameType = -1;
  dispose() {
    if (!this._disposed) {
      this.disposeTable();
      this._gameEngine = null;
      this._entries = null;
      this._disposed = true;
    }
  }
  disposeTable() {
    this._currentIndex = -1;
    this._entries = null;
    this._totalListSize = -1;
    this._requestPending = true;
  }
  addEntries(e, t) {
    this._totalListSize = t;
    if (this._entries == null) {
      this._entries = e;
      this.initializeList();
    } else {
      this._entries = e;
      this.updateCurrentIndex();
    }
    this._requestPending = false;
  }
  addGroupEntries(e, t, r) {
    this._favouriteGroupId = r;
    this._totalListSize = t;
    if (this._entries == null) {
      this._entries = e;
      this.initializeList();
    } else {
      this._entries = e;
      this.updateCurrentIndex();
    }
    this._requestPending = false;
  }
  initializeList() {
    let e = this._entries ?? [];
    let t = 0;
    for (let r = 0; r < e.length; r++) {
      let a = e[r];
      let s = a.gender === "g";
      if (!s && a.userId === this._sessionUserId) {
        t = r;
        break;
      }
      if (s && a.userId === this._favouriteGroupId) {
        t = r;
        break;
      }
    }
    if (t >= this._viewSize) {
      this._currentIndex = t - Math.floor(this._viewSize / 2);
    } else {
      this._currentIndex = 0;
    }
  }
  updateCurrentIndex() {
    if (this._currentIndex < 0) {
      this._currentIndex += this._windowSize;
    } else {
      this._currentIndex -= this._windowSize;
    }
  }
  scrollUp() {
    if (this._requestPending) return false;
    this._currentIndex -= this._viewSize;
    if (this._currentIndex < 0) {
      let e = this._entries?.[0]?.rank ?? 1;
      if (e > 1) {
        let t = Math.max(1, e - this._windowSize);
        let r = this.getMessageComposer(this._requestedGameType, t, LeaderboardTable.SCROLL_UP);
        this._gameEngine?.communication?.connection?.send(r);
        this._requestPending = true;
        return false;
      }
      this._currentIndex = 0;
    }
    return true;
  }
  getMessageComposer(e, t, r) {
    return new Game2GetFriendsLeaderboardComposer(e, t, r, this._viewSize, this._windowSize);
  }
  scrollDown() {
    if (this._requestPending) return false;
    this._currentIndex += this._viewSize;
    let e = this._entries ?? [];
    if (this._currentIndex + this._viewSize >= e.length) {
      let t = e[e.length - 1]?.rank ?? 0;
      if (t < this._totalListSize) {
        let r = t + 1;
        let a = this.getMessageComposer(this._requestedGameType, r, LeaderboardTable.SCROLL_DOWN);
        this._gameEngine?.communication?.connection?.send(a);
        this._requestPending = true;
        return false;
      }
    }
    return true;
  }
  revertToDefaultView(e) {
    this.disposeTable();
    let t = this.getMessageComposer(e, -1, LeaderboardTable.SCROLL_DOWN);
    this._gameEngine?.communication?.connection?.send(t);
    this._requestPending = true;
    this._requestedGameType = e;
  }
  getVisibleEntries() {
    let e = [];
    let t = this._entries ?? [];
    for (let r = this._currentIndex; r < Math.min(t.length, this._currentIndex + this._viewSize); r++)
      if (r >= 0) {
        e.push(t[r]);
      }
    return e;
  }
  canScrollUp() {
    let e = this._entries ?? [];
    return this._requestPending || e.length === 0 ? false : !(e[0].rank === 1 && this._currentIndex <= 0);
  }
  canScrollDown() {
    let e = this._entries ?? [];
    return this._requestPending || e.length === 0
      ? false
      : !(e[e.length - 1].rank >= this._totalListSize && this._currentIndex + this._viewSize >= e.length);
  }
  get viewSize() {
    return this._viewSize;
  }
  get favouriteGroupId() {
    return this._favouriteGroupId;
  }
};

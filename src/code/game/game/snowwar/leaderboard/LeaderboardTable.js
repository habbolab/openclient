var LeaderboardTable = class LeaderboardTable {
  constructor(gameEngine) {
    this._gameEngine = gameEngine;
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
  addEntries(entries, totalListSize) {
    this._totalListSize = totalListSize;
    if (this._entries == null) {
      this._entries = entries;
      this.initializeList();
    } else {
      this._entries = entries;
      this.updateCurrentIndex();
    }
    this._requestPending = false;
  }
  addGroupEntries(entries, totalListSize, favouriteGroupId) {
    this._favouriteGroupId = favouriteGroupId;
    this._totalListSize = totalListSize;
    if (this._entries == null) {
      this._entries = entries;
      this.initializeList();
    } else {
      this._entries = entries;
      this.updateCurrentIndex();
    }
    this._requestPending = false;
  }
  initializeList() {
    let entries = this._entries ?? [];
    let ownIndex = 0;
    for (let i = 0; i < entries.length; i++) {
      let entry = entries[i];
      let isGroup = entry.gender === "g";
      if (!isGroup && entry.userId === this._sessionUserId) {
        ownIndex = i;
        break;
      }
      if (isGroup && entry.userId === this._favouriteGroupId) {
        ownIndex = i;
        break;
      }
    }
    if (ownIndex >= this._viewSize) {
      this._currentIndex = ownIndex - Math.floor(this._viewSize / 2);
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
      let rank = this._entries?.[0]?.rank ?? 1;
      if (rank > 1) {
        let startRank = Math.max(1, rank - this._windowSize);
        let messageComposer = this.getMessageComposer(this._requestedGameType, startRank, LeaderboardTable.SCROLL_UP);
        this._gameEngine?.communication?.connection?.send(messageComposer);
        this._requestPending = true;
        return false;
      }
      this._currentIndex = 0;
    }
    return true;
  }
  getMessageComposer(gameType, startRank, scrollDirection) {
    return new Game2GetFriendsLeaderboardComposer(
      gameType,
      startRank,
      scrollDirection,
      this._viewSize,
      this._windowSize,
    );
  }
  scrollDown() {
    if (this._requestPending) return false;
    this._currentIndex += this._viewSize;
    let entries = this._entries ?? [];
    if (this._currentIndex + this._viewSize >= entries.length) {
      let rank = entries[entries.length - 1]?.rank ?? 0;
      if (rank < this._totalListSize) {
        let startRank = rank + 1;
        let messageComposer = this.getMessageComposer(this._requestedGameType, startRank, LeaderboardTable.SCROLL_DOWN);
        this._gameEngine?.communication?.connection?.send(messageComposer);
        this._requestPending = true;
        return false;
      }
    }
    return true;
  }
  revertToDefaultView(requestedGameType) {
    this.disposeTable();
    let messageComposer = this.getMessageComposer(requestedGameType, -1, LeaderboardTable.SCROLL_DOWN);
    this._gameEngine?.communication?.connection?.send(messageComposer);
    this._requestPending = true;
    this._requestedGameType = requestedGameType;
  }
  getVisibleEntries() {
    let visibleEntries = [];
    let entries = this._entries ?? [];
    for (let i = this._currentIndex; i < Math.min(entries.length, this._currentIndex + this._viewSize); i++)
      if (i >= 0) {
        visibleEntries.push(entries[i]);
      }
    return visibleEntries;
  }
  canScrollUp() {
    let entries = this._entries ?? [];
    return this._requestPending || entries.length === 0 ? false : !(entries[0].rank === 1 && this._currentIndex <= 0);
  }
  canScrollDown() {
    let entries = this._entries ?? [];
    return this._requestPending || entries.length === 0
      ? false
      : !(
          entries[entries.length - 1].rank >= this._totalListSize &&
          this._currentIndex + this._viewSize >= entries.length
        );
  }
  get viewSize() {
    return this._viewSize;
  }
  get favouriteGroupId() {
    return this._favouriteGroupId;
  }
};

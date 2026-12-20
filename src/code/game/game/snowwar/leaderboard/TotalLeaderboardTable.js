var TotalLeaderboardTable = class extends LeaderboardTable {
  static {
    __name(this, "TotalLeaderboardTable");
  }
  _ownEntry = null;
  constructor(snowWarEngine) {
    super(snowWarEngine);
    this._viewSize -= 1;
  }
  dispose() {
    super.dispose();
    this._ownEntry = null;
  }
  addEntries(entries, totalListSize) {
    this._ownEntry = entries.pop() ?? null;
    super.addEntries(entries, totalListSize);
  }
  getMessageComposer(gameType, startRank, scrollDirection) {
    return new Game2GetTotalLeaderboardComposer(gameType, startRank, scrollDirection, this._viewSize, this._windowSize);
  }
  getVisibleEntries() {
    let visibleEntries = super.getVisibleEntries();
    if (this._ownEntry != null) {
      visibleEntries.push(this._ownEntry);
    }
    return visibleEntries;
  }
  initializeList() {
    this._currentIndex = 0;
  }
};

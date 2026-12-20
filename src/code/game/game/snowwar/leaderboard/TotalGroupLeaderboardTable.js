var TotalGroupLeaderboardTable = class extends LeaderboardTable {
  static {
    __name(this, "TotalGroupLeaderboardTable");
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
  addGroupEntries(entries, totalListSize, favouriteGroupId) {
    this._ownEntry = favouriteGroupId > 0 ? (entries.pop() ?? null) : null;
    super.addGroupEntries(entries, totalListSize, favouriteGroupId);
  }
  getVisibleEntries() {
    let visibleEntries = super.getVisibleEntries();
    if (this._ownEntry != null) {
      visibleEntries.push(this._ownEntry);
    }
    return visibleEntries;
  }
  getMessageComposer(gameType, startRank, scrollDirection) {
    return new Game2GetTotalGroupLeaderboardComposer(
      gameType,
      startRank,
      scrollDirection,
      this._viewSize,
      this._windowSize,
    );
  }
};

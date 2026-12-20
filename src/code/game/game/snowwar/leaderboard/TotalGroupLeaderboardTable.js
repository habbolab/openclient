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
  addGroupEntries(e, t, r) {
    this._ownEntry = r > 0 ? (e.pop() ?? null) : null;
    super.addGroupEntries(e, t, r);
  }
  getVisibleEntries() {
    let visibleEntries = super.getVisibleEntries();
    if (this._ownEntry != null) {
      visibleEntries.push(this._ownEntry);
    }
    return visibleEntries;
  }
  getMessageComposer(e, t, r) {
    return new Game2GetTotalGroupLeaderboardComposer(e, t, r, this._viewSize, this._windowSize);
  }
};

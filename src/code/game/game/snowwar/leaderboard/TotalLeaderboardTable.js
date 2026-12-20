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
  addEntries(e, t) {
    this._ownEntry = e.pop() ?? null;
    super.addEntries(e, t);
  }
  getMessageComposer(e, t, r) {
    return new Game2GetTotalLeaderboardComposer(e, t, r, this._viewSize, this._windowSize);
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

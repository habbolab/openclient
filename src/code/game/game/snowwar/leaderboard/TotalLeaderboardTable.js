var TotalLeaderboardTable = class extends LeaderboardTable {
  static {
    __name(this, "TotalLeaderboardTable");
  }
  _ownEntry = null;
  constructor(e) {
    super(e);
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
    let e = super.getVisibleEntries();
    if (this._ownEntry != null) {
      e.push(this._ownEntry);
    }
    return e;
  }
  initializeList() {
    this._currentIndex = 0;
  }
};

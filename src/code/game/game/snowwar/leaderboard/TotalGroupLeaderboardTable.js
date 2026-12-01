var TotalGroupLeaderboardTable = class extends LeaderboardTable {
  static {
    __name(this, "TotalGroupLeaderboardTable");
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
  addGroupEntries(e, t, r) {
    this._ownEntry = r > 0 ? (e.pop() ?? null) : null;
    super.addGroupEntries(e, t, r);
  }
  getVisibleEntries() {
    let e = super.getVisibleEntries();
    if (this._ownEntry != null) {
      e.push(this._ownEntry);
    }
    return e;
  }
  getMessageComposer(e, t, r) {
    return new Game2GetTotalGroupLeaderboardComposer(e, t, r, this._viewSize, this._windowSize);
  }
};

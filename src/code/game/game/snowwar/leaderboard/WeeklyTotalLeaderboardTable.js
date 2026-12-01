var WeeklyTotalLeaderboardTable = class extends TotalLeaderboardTable {
  static {
    __name(this, "WeeklyTotalLeaderboardTable");
  }
  _offset = 0;
  _maxOffset = 0;
  constructor(e) {
    super(e);
  }
  get offset() {
    return this._offset;
  }
  set offset(e) {
    if (e >= 0 && e <= this._maxOffset) {
      this._offset = e;
    }
  }
  get maxOffset() {
    return this._maxOffset;
  }
  set maxOffset(e) {
    this._maxOffset = e;
  }
  getMessageComposer(e, t, r) {
    return new Game2GetWeeklyLeaderboardComposer(e, this._offset, t, r, this._viewSize, this._windowSize);
  }
};

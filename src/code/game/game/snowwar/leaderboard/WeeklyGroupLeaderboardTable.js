var WeeklyGroupLeaderboardTable = class extends TotalGroupLeaderboardTable {
  static {
    __name(this, "WeeklyGroupLeaderboardTable");
  }
  _offset = 0;
  _maxOffset = 0;
  constructor(snowWarEngine) {
    super(snowWarEngine);
  }
  get offset() {
    return this._offset;
  }
  set offset(offset) {
    if (offset >= 0 && offset <= this._maxOffset) {
      this._offset = offset;
    }
  }
  get maxOffset() {
    return this._maxOffset;
  }
  set maxOffset(maxOffset) {
    this._maxOffset = maxOffset;
  }
  getMessageComposer(gameType, startRank, scrollDirection) {
    return new Game2GetWeeklyGroupLeaderboardComposer(
      gameType,
      this._offset,
      startRank,
      scrollDirection,
      this._viewSize,
      this._windowSize,
    );
  }
};

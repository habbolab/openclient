var Game2GetWeeklyFriendsLeaderboardComposer = class {
  static {
    __name(this, "Game2GetWeeklyFriendsLeaderboardComposer");
  }
  _data = [];
  constructor(gameType, offset, startRank, scrollDirection, viewSize, windowSize) {
    this._data.push(gameType);
    this._data.push(offset);
    this._data.push(startRank);
    this._data.push(scrollDirection);
    this._data.push(viewSize);
    this._data.push(windowSize);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};

var Game2GetTotalGroupLeaderboardComposer = class {
  static {
    __name(this, "Game2GetTotalGroupLeaderboardComposer");
  }
  _data = [];
  constructor(gameType, startRank, scrollDirection, viewSize, windowSize) {
    this._data.push(gameType);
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

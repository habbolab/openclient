var Game2GroupLeaderboardParser = class {
  static {
    __name(this, "Game2GroupLeaderboardParser");
  }
  _gameTypeId = -1;
  _leaderboard = null;
  _totalListSize = -1;
  _favouriteGroupId = -1;
  flush() {
    this._gameTypeId = -1;
    this._leaderboard = null;
    this._totalListSize = -1;
    this._favouriteGroupId = -1;
    return true;
  }
  parse(e) {
    this._leaderboard = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._leaderboard.push(new LeaderboardEntry(e));
    this._totalListSize = e.readInteger();
    this._gameTypeId = e.readInteger();
    this._favouriteGroupId = e.readInteger();
    return true;
  }
  get gameTypeId() {
    return this._gameTypeId;
  }
  get leaderboard() {
    return this._leaderboard;
  }
  get totalListSize() {
    return this._totalListSize;
  }
  get favouriteGroupId() {
    return this._favouriteGroupId;
  }
};

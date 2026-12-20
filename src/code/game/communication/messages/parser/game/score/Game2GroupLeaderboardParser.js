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
  parse(wrapper) {
    this._leaderboard = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._leaderboard.push(new LeaderboardEntry(wrapper));
    this._totalListSize = wrapper.readInteger();
    this._gameTypeId = wrapper.readInteger();
    this._favouriteGroupId = wrapper.readInteger();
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

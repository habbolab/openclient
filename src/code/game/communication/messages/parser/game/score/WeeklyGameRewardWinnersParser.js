var WeeklyGameRewardWinnersParser = class {
  static {
    __name(this, "WeeklyGameRewardWinnersParser");
  }
  _gameTypeId = -1;
  _winners = [];
  get gameTypeId() {
    return this._gameTypeId;
  }
  get winners() {
    return this._winners;
  }
  flush() {
    this._gameTypeId = -1;
    this._winners = [];
    return true;
  }
  parse(e) {
    this._gameTypeId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; ++r) this._winners.push(new GameRewardWinnerEntry(e));
    return true;
  }
};

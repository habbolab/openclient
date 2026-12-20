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
  parse(wrapper) {
    this._gameTypeId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; ++i) this._winners.push(new GameRewardWinnerEntry(wrapper));
    return true;
  }
};

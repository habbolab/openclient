var Game2GameEndingMessageParser = class {
  static {
    __name(this, "Game2GameEndingMessageParser");
  }
  _timeToNextState = -1;
  _teams = [];
  _teamScores = [];
  _generalStats = null;
  _gameResult = null;
  _mode = 0;
  _snowmanOutcome = 0;
  flush() {
    this._timeToNextState = -1;
    this._teams = [];
    this._teamScores = [];
    this._mode = 0;
    this._snowmanOutcome = 0;
    return false;
  }
  parse(wrapper) {
    this._timeToNextState = wrapper.readInteger();
    this._gameResult = new Game2GameResult(wrapper);
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._teams.push(new Game2TeamScoreData(wrapper));
    this._generalStats = new Game2SnowWarGameStats(wrapper);
    this._mode =
      wrapper.bytesAvailable > 0 ? parseSnowStormMode(wrapper.readInteger()) : this._gameResult.isDeathMatch ? 1 : 0;
    this._snowmanOutcome = wrapper.bytesAvailable > 0 ? parseSnowmanOutcome(wrapper.readInteger()) : 0;
    return true;
  }
  get timeToNextState() {
    return this._timeToNextState;
  }
  get teams() {
    return this._teams;
  }
  get teamScores() {
    return this._teamScores;
  }
  get gameResult() {
    return this._gameResult;
  }
  get generalStats() {
    return this._generalStats;
  }
  get mode() {
    return this._mode;
  }
  get snowmanOutcome() {
    return this._snowmanOutcome;
  }
};

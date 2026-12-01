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
  parse(e) {
    this._timeToNextState = e.readInteger();
    this._gameResult = new Game2GameResult(e);
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._teams.push(new Game2TeamScoreData(e));
    this._generalStats = new Game2SnowWarGameStats(e);
    this._mode = e.bytesAvailable > 0 ? parseSnowStormMode(e.readInteger()) : this._gameResult.isDeathMatch ? 1 : 0;
    this._snowmanOutcome = e.bytesAvailable > 0 ? parseSnowmanOutcome(e.readInteger()) : 0;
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

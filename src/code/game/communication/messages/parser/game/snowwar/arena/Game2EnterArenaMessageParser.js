var Game2EnterArenaMessageParser = class {
  static {
    __name(this, "Game2EnterArenaMessageParser");
  }
  _gameType = -1;
  _fieldType = -1;
  _numberOfTeams = -1;
  _players = [];
  _gameLevel = null;
  _mode = 0;
  flush() {
    this._gameType = -1;
    this._fieldType = -1;
    this._numberOfTeams = -1;
    this._mode = 0;
    for (let e of this._players) e.dispose();
    this._players = [];
    return true;
  }
  parse(e) {
    this._gameType = e.readInteger();
    this._fieldType = e.readInteger();
    this._numberOfTeams = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new Game2PlayerData();
      a.parse(e);
      this._players.push(a);
    }
    this._gameLevel = new GameLevelData(e);
    this._mode =
      e.bytesAvailable > 0 ? parseSnowStormMode(e.readInteger()) : snowStormModeFromTeamCount(this._numberOfTeams);
    return true;
  }
  get gameType() {
    return this._gameType;
  }
  get fieldType() {
    return this._fieldType;
  }
  get teamCount() {
    return this._numberOfTeams;
  }
  get players() {
    return this._players;
  }
  get gameLevel() {
    return this._gameLevel;
  }
  get mode() {
    return this._mode;
  }
};

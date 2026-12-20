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
    for (let player of this._players) player.dispose();
    this._players = [];
    return true;
  }
  parse(wrapper) {
    this._gameType = wrapper.readInteger();
    this._fieldType = wrapper.readInteger();
    this._numberOfTeams = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let game2PlayerData = new Game2PlayerData();
      game2PlayerData.parse(wrapper);
      this._players.push(game2PlayerData);
    }
    this._gameLevel = new GameLevelData(wrapper);
    this._mode =
      wrapper.bytesAvailable > 0
        ? parseSnowStormMode(wrapper.readInteger())
        : snowStormModeFromTeamCount(this._numberOfTeams);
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

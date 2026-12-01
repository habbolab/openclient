var GameLobbyData = class {
  static {
    __name(this, "GameLobbyData");
  }
  _gameId;
  _levelName;
  _gameType;
  _fieldType;
  _numberOfTeams;
  _maximumPlayers;
  _owningPlayerName;
  _levelEntryId;
  _players = [];
  _mode;
  constructor(e) {
    this._gameId = e.readInteger();
    this._levelName = e.readString();
    this._gameType = e.readInteger();
    this._fieldType = e.readInteger();
    this._numberOfTeams = e.readInteger();
    this._maximumPlayers = e.readInteger();
    this._owningPlayerName = e.readString();
    this._levelEntryId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._players.push(new GameLobbyPlayerData(e));
    if (e.bytesAvailable > 0) {
      let r = e.readInteger();
      for (let a = 0; a < r; a++) {
        e.readInteger();
        e.readInteger();
      }
      e.readInteger();
    }
    this._mode =
      e.bytesAvailable > 0 ? parseSnowStormMode(e.readInteger()) : snowStormModeFromTeamCount(this._numberOfTeams);
  }
  get gameId() {
    return this._gameId;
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
  get maximumPlayers() {
    return this._maximumPlayers;
  }
  get owningPlayerName() {
    return this._owningPlayerName;
  }
  get levelEntryId() {
    return this._levelEntryId;
  }
  get players() {
    return this._players;
  }
  get mode() {
    return this._mode;
  }
};

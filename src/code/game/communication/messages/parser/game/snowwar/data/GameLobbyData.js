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
  constructor(wrapper) {
    this._gameId = wrapper.readInteger();
    this._levelName = wrapper.readString();
    this._gameType = wrapper.readInteger();
    this._fieldType = wrapper.readInteger();
    this._numberOfTeams = wrapper.readInteger();
    this._maximumPlayers = wrapper.readInteger();
    this._owningPlayerName = wrapper.readString();
    this._levelEntryId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._players.push(new GameLobbyPlayerData(wrapper));
    if (wrapper.bytesAvailable > 0) {
      let count = wrapper.readInteger();
      for (let i = 0; i < count; i++) {
        wrapper.readInteger();
        wrapper.readInteger();
      }
      wrapper.readInteger();
    }
    this._mode =
      wrapper.bytesAvailable > 0
        ? parseSnowStormMode(wrapper.readInteger())
        : snowStormModeFromTeamCount(this._numberOfTeams);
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

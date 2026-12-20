var Game2QuickJoinGameMessageComposer = class {
  static {
    __name(this, "Game2QuickJoinGameMessageComposer");
  }
  constructor(numberOfTeams = 2, mode = snowStormModeFromTeamCount(numberOfTeams)) {
    this._numberOfTeams = numberOfTeams;
    this._mode = mode;
  }
  getMessageArray() {
    return this._mode === 2 ? [2, 2] : this._numberOfTeams === 1 ? [1] : [];
  }
  dispose() {}
};

var Game2QuickJoinGameMessageComposer = class {
  static {
    __name(this, "Game2QuickJoinGameMessageComposer");
  }
  constructor(e = 2, t = snowStormModeFromTeamCount(e)) {
    this._numberOfTeams = e;
    this._mode = t;
  }
  getMessageArray() {
    return this._mode === 2 ? [2, 2] : this._numberOfTeams === 1 ? [1] : [];
  }
  dispose() {}
};

var Game2UserJoinedGameMessageParser = class {
  static {
    __name(this, "Game2UserJoinedGameMessageParser");
  }
  _user = null;
  _wasTeamSwitched = false;
  flush() {
    return false;
  }
  parse(e) {
    this._user = new GameLobbyPlayerData(e);
    this._wasTeamSwitched = e.readBoolean();
    return true;
  }
  get user() {
    return this._user;
  }
  get wasTeamSwitched() {
    return this._wasTeamSwitched;
  }
};

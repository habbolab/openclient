var Game2UserJoinedGameMessageParser = class {
  static {
    __name(this, "Game2UserJoinedGameMessageParser");
  }
  _user = null;
  _wasTeamSwitched = false;
  flush() {
    return false;
  }
  parse(wrapper) {
    this._user = new GameLobbyPlayerData(wrapper);
    this._wasTeamSwitched = wrapper.readBoolean();
    return true;
  }
  get user() {
    return this._user;
  }
  get wasTeamSwitched() {
    return this._wasTeamSwitched;
  }
};

var Game2GameLongDataMessageParser = class {
  static {
    __name(this, "Game2GameLongDataMessageParser");
  }
  _gameLobbyData = null;
  flush() {
    return false;
  }
  parse(e) {
    this._gameLobbyData = new GameLobbyData(e);
    return true;
  }
  get gameLobbyData() {
    return this._gameLobbyData;
  }
};

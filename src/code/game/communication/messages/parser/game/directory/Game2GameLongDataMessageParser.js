var Game2GameLongDataMessageParser = class {
  static {
    __name(this, "Game2GameLongDataMessageParser");
  }
  _gameLobbyData = null;
  flush() {
    return false;
  }
  parse(wrapper) {
    this._gameLobbyData = new GameLobbyData(wrapper);
    return true;
  }
  get gameLobbyData() {
    return this._gameLobbyData;
  }
};

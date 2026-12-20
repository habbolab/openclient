var Game2GameCreatedMessageParser = class {
  static {
    __name(this, "Game2GameCreatedMessageParser");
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

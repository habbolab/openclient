var Game2GameStartedMessageParser = class {
  static {
    __name(this, "Game2GameStartedMessageParser");
  }
  _lobbyData = null;
  flush() {
    this._lobbyData = null;
    return true;
  }
  parse(e) {
    this._lobbyData = new GameLobbyData(e);
    return true;
  }
  get lobbyData() {
    return this._lobbyData;
  }
};

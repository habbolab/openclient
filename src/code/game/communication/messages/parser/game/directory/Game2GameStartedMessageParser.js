var Game2GameStartedMessageParser = class {
  static {
    __name(this, "Game2GameStartedMessageParser");
  }
  _lobbyData = null;
  flush() {
    this._lobbyData = null;
    return true;
  }
  parse(wrapper) {
    this._lobbyData = new GameLobbyData(wrapper);
    return true;
  }
  get lobbyData() {
    return this._lobbyData;
  }
};

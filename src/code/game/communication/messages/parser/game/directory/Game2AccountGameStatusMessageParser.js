var Game2AccountGameStatusMessageParser = class {
  static {
    __name(this, "Game2AccountGameStatusMessageParser");
  }
  _gameTypeId = 0;
  _freeGamesLeft = 0;
  _gamesPlayedTotal = 0;
  get gameTypeId() {
    return this._gameTypeId;
  }
  get freeGamesLeft() {
    return this._freeGamesLeft;
  }
  get gamesPlayedTotal() {
    return this._gamesPlayedTotal;
  }
  get hasUnlimitedGames() {
    return this._freeGamesLeft === -1;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._gameTypeId = wrapper.readInteger();
    this._freeGamesLeft = wrapper.readInteger();
    this._gamesPlayedTotal = wrapper.readInteger();
    return true;
  }
};

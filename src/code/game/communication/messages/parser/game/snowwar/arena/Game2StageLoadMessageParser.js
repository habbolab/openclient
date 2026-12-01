var Game2StageLoadMessageParser = class {
  static {
    __name(this, "Game2StageLoadMessageParser");
  }
  _gameType = -1;
  flush() {
    this._gameType = -1;
    return true;
  }
  parse(e) {
    this._gameType = e.readInteger();
    return true;
  }
  get gameType() {
    return this._gameType;
  }
};

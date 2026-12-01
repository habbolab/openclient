var Game2GameRejoinMessageParser = class {
  static {
    __name(this, "Game2GameRejoinMessageParser");
  }
  _roomBeforeGame = 0;
  flush() {
    return false;
  }
  parse(e) {
    this._roomBeforeGame = e.readInteger();
    return true;
  }
  get roomBeforeGame() {
    return this._roomBeforeGame;
  }
};

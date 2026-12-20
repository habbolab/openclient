var Game2GameRejoinMessageParser = class {
  static {
    __name(this, "Game2GameRejoinMessageParser");
  }
  _roomBeforeGame = 0;
  flush() {
    return false;
  }
  parse(wrapper) {
    this._roomBeforeGame = wrapper.readInteger();
    return true;
  }
  get roomBeforeGame() {
    return this._roomBeforeGame;
  }
};

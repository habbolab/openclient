var Game2EnterArenaFailedMessageParser = class {
  static {
    __name(this, "Game2EnterArenaFailedMessageParser");
  }
  static GAME_ALREADY_STARTED = 1;
  static GAME_FULL = 4;
  static NO_FREE_GAMES_LEFT = 3;
  static USER_ALREADY_IN_GAME = 2;
  _reason = 0;
  get reason() {
    return this._reason;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._reason = wrapper.readInteger();
    return true;
  }
};

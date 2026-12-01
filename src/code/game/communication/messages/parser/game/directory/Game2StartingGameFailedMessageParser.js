var Game2StartingGameFailedMessageParser = class {
  static {
    __name(this, "Game2StartingGameFailedMessageParser");
  }
  static GAME_HAS_NO_OWNER = 2;
  static NOT_ENOUGH_PLAYERS = 1;
  _reason = 0;
  get reason() {
    return this._reason;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._reason = e.readInteger();
    return true;
  }
};

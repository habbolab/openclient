var Game2PlayerExitedGameArenaMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2PlayerExitedGameArenaMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2PlayerExitedGameArenaMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

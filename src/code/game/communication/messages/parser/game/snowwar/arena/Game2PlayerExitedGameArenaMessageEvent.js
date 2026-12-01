var Game2PlayerExitedGameArenaMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2PlayerExitedGameArenaMessageEvent");
  }
  constructor(e) {
    super(e, Game2PlayerExitedGameArenaMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

var Game2ArenaEnteredMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2ArenaEnteredMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2ArenaEnteredMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

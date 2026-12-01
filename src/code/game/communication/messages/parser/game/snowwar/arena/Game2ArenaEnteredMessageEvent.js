var Game2ArenaEnteredMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2ArenaEnteredMessageEvent");
  }
  constructor(e) {
    super(e, Game2ArenaEnteredMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

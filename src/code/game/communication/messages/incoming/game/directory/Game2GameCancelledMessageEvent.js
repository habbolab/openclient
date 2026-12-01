var Game2GameCancelledMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameCancelledMessageEvent");
  }
  constructor(e) {
    super(e, Game2GameCancelledMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

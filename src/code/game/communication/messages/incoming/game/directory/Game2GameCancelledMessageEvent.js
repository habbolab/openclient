var Game2GameCancelledMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameCancelledMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2GameCancelledMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

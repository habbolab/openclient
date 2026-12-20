var Game2GameLongDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameLongDataMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2GameLongDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

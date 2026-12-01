var Game2GameLongDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameLongDataMessageEvent");
  }
  constructor(e) {
    super(e, Game2GameLongDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

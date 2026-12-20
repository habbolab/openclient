var Game2GameNotFoundMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameNotFoundMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2GameNotFoundMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

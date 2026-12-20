var Game2AccountGameStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2AccountGameStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2AccountGameStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

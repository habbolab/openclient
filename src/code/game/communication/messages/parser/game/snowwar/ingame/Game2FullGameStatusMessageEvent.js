var Game2FullGameStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2FullGameStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2FullGameStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

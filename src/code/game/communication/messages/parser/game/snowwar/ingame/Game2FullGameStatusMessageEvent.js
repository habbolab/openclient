var Game2FullGameStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2FullGameStatusMessageEvent");
  }
  constructor(e) {
    super(e, Game2FullGameStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

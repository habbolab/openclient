var Game2StartCounterMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StartCounterMessageEvent");
  }
  constructor(e) {
    super(e, Game2StartCounterMessageParser);
  }
  getParser() {
    return this._parser;
  }
};

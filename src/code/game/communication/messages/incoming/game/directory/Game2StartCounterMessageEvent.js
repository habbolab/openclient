var Game2StartCounterMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StartCounterMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2StartCounterMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
